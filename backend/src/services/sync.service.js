const Employee = require('../models/Employee');
const EmployeeSnapshot = require('../models/EmployeeSnapshot');
const SyncHistory = require('../models/SyncHistory');
const AttributeMapping = require('../models/AttributeMapping');
const excelService = require('./excel.service');
const mappingService = require('./mapping.service');
const graphService = require('./graph.service');
const ruleService = require('./rule.service');
const auditService = require('./audit.service');
const compareEmployees = require('../utils/compareEmployees');
const EntraConnection = require('../models/EntraConnection');
const { decrypt } = require('../utils/encrypt');

/**
 * Runs the JML diff between the uploaded Excel and the last known snapshot.
 * Returns { joiners, movers, leavers } without writing to Entra.
 *
 * @param {string} customerId
 * @param {string} filePath       - path to uploaded Excel file
 * @returns {{ joiners, movers, leavers, syncId }}
 */
const preview = async (customerId, filePath) => {
  const attrMapping = await AttributeMapping.findOne({ customerId });
  if (!attrMapping || attrMapping.mappings.length === 0) {
    throw Object.assign(new Error('No attribute mapping configured for this customer'), { statusCode: 400 });
  }

  const { rows } = excelService.parse(filePath);
  const incoming = mappingService.applyMapping(rows, attrMapping.mappings);

  // Build a lookup map: correlationKey → normalized employee
  const incomingMap = {};
  for (const emp of incoming) {
    incomingMap[emp._correlationKey] = emp;
  }

  // Get last snapshot
  const lastSnapshot = await EmployeeSnapshot.findOne({ customerId }).sort({ takenAt: -1 });
  const previousMap = lastSnapshot ? lastSnapshot.employees : {};

  const joiners = [];
  const movers = [];
  const leavers = [];

  // Detect joiners + movers
  for (const [key, emp] of Object.entries(incomingMap)) {
    if (!previousMap[key]) {
      joiners.push(emp);
    } else {
      const changedFields = compareEmployees(previousMap[key], emp);
      if (changedFields.length > 0) {
        movers.push({ ...emp, _changedFields: changedFields });
      }
    }
  }

  // Detect leavers (present in previous snapshot but not in incoming)
  for (const key of Object.keys(previousMap)) {
    if (!incomingMap[key]) {
      leavers.push(previousMap[key]);
    }
  }

  // Record a preview sync entry
  const syncRecord = await SyncHistory.create({
    customerId,
    type: 'preview',
    status: 'completed',
    summary: { joiners: joiners.length, movers: movers.length, leavers: leavers.length },
    completedAt: new Date(),
  });

  return { joiners, movers, leavers, syncId: syncRecord._id };
};

/**
 * Executes the sync: applies JML changes to Entra and updates the local employee store.
 *
 * @param {string} customerId
 * @param {string} filePath
 * @param {string} triggeredBy    - User ObjectId
 */
const run = async (customerId, filePath, triggeredBy) => {
  const syncRecord = await SyncHistory.create({ customerId, triggeredBy, type: 'run', status: 'running' });

  try {
    const attrMapping = await AttributeMapping.findOne({ customerId });
    if (!attrMapping || attrMapping.mappings.length === 0) {
      throw Object.assign(new Error('No attribute mapping configured'), { statusCode: 400 });
    }

    const conn = await EntraConnection.findOne({ customerId, isActive: true });
    if (!conn) throw Object.assign(new Error('No active Entra connection'), { statusCode: 400 });

    const secret = decrypt(conn.clientSecret);
    const { rows } = excelService.parse(filePath);
    const incoming = mappingService.applyMapping(rows, attrMapping.mappings);

    const incomingMap = {};
    for (const emp of incoming) incomingMap[emp._correlationKey] = emp;

    const lastSnapshot = await EmployeeSnapshot.findOne({ customerId }).sort({ takenAt: -1 });
    const previousMap = lastSnapshot ? lastSnapshot.employees : {};

    const errors = [];
    let joiners = 0, movers = 0, leavers = 0;

    // --- JOINERS ---
    for (const [key, emp] of Object.entries(incomingMap)) {
      if (previousMap[key]) continue;

      try {
        // Check if user exists in Entra by correlation key (smart upsert)
        let entraUser = await graphService.findUser(conn.tenantId, conn.clientId, secret, emp._correlationField, key);
        let entraObjectId;

        if (entraUser) {
          // User exists — enable and update attributes
          const payload = mappingService.buildGraphPayload(emp, attrMapping.mappings);
          payload.accountEnabled = true;
          await graphService.updateUser(conn.tenantId, conn.clientId, secret, entraUser.id, payload);
          entraObjectId = entraUser.id;
          await auditService.log({ customerId, syncId: syncRecord._id, action: 'entra_update', correlationKey: key, displayName: emp.displayName, details: { reactivated: true } });
        } else {
          // Create new user
          const payload = mappingService.buildGraphPayload(emp, attrMapping.mappings, {
            password: require('../utils/generatePassword')(),
            forceChangePasswordNextSignIn: true,
          });
          const created = await graphService.createUser(conn.tenantId, conn.clientId, secret, payload);
          entraObjectId = created.id;
          await auditService.log({ customerId, syncId: syncRecord._id, action: 'entra_create', correlationKey: key, displayName: emp.displayName });
        }

        // Assign Entra groups based on department rule
        const groups = await ruleService.getGroupsForDepartment(customerId, emp.department);
        for (const groupId of groups) {
          await graphService.addToGroup(conn.tenantId, conn.clientId, secret, groupId, entraObjectId);
          await auditService.log({ customerId, syncId: syncRecord._id, action: 'group_add', correlationKey: key, displayName: emp.displayName, details: { groupId } });
        }

        // Upsert employee record
        await Employee.findOneAndUpdate(
          { customerId, correlationKey: key },
          { ...emp, entraObjectId, status: 'active', rawAttributes: emp },
          { upsert: true, new: true }
        );

        await auditService.log({ customerId, syncId: syncRecord._id, action: 'joiner', correlationKey: key, displayName: emp.displayName });
        joiners++;
      } catch (err) {
        errors.push(`Joiner ${key}: ${err.message}`);
        await auditService.log({ customerId, syncId: syncRecord._id, action: 'joiner', correlationKey: key, status: 'failed', errorMessage: err.message });
      }
    }

    // --- MOVERS ---
    for (const [key, emp] of Object.entries(incomingMap)) {
      if (!previousMap[key]) continue;
      const changedFields = compareEmployees(previousMap[key], emp);
      if (changedFields.length === 0) continue;

      try {
        const existingEmployee = await Employee.findOne({ customerId, correlationKey: key });
        const entraObjectId = existingEmployee?.entraObjectId;

        if (entraObjectId) {
          const payload = mappingService.buildGraphPayload(emp, attrMapping.mappings);
          await graphService.updateUser(conn.tenantId, conn.clientId, secret, entraObjectId, payload);
          await auditService.log({ customerId, syncId: syncRecord._id, action: 'entra_update', correlationKey: key, displayName: emp.displayName, details: { changedFields } });

          // Re-evaluate group membership if department changed
          if (changedFields.includes('department')) {
            const oldGroups = await ruleService.getGroupsForDepartment(customerId, previousMap[key].department);
            const newGroups = await ruleService.getGroupsForDepartment(customerId, emp.department);
            const toRemove = oldGroups.filter((g) => !newGroups.includes(g));
            const toAdd = newGroups.filter((g) => !oldGroups.includes(g));

            for (const g of toRemove) {
              await graphService.removeFromGroup(conn.tenantId, conn.clientId, secret, g, entraObjectId);
              await auditService.log({ customerId, syncId: syncRecord._id, action: 'group_remove', correlationKey: key, details: { groupId: g } });
            }
            for (const g of toAdd) {
              await graphService.addToGroup(conn.tenantId, conn.clientId, secret, g, entraObjectId);
              await auditService.log({ customerId, syncId: syncRecord._id, action: 'group_add', correlationKey: key, details: { groupId: g } });
            }
          }
        }

        await Employee.findOneAndUpdate({ customerId, correlationKey: key }, { ...emp, rawAttributes: emp });
        await auditService.log({ customerId, syncId: syncRecord._id, action: 'mover', correlationKey: key, displayName: emp.displayName, details: { changedFields } });
        movers++;
      } catch (err) {
        errors.push(`Mover ${key}: ${err.message}`);
        await auditService.log({ customerId, syncId: syncRecord._id, action: 'mover', correlationKey: key, status: 'failed', errorMessage: err.message });
      }
    }

    // --- LEAVERS ---
    for (const key of Object.keys(previousMap)) {
      if (incomingMap[key]) continue;

      try {
        const existingEmployee = await Employee.findOne({ customerId, correlationKey: key });
        const entraObjectId = existingEmployee?.entraObjectId;

        if (entraObjectId) {
          await graphService.disableUser(conn.tenantId, conn.clientId, secret, entraObjectId);
          await auditService.log({ customerId, syncId: syncRecord._id, action: 'entra_disable', correlationKey: key, displayName: previousMap[key].displayName });

          const groups = await ruleService.getGroupsForDepartment(customerId, previousMap[key].department);
          for (const g of groups) {
            await graphService.removeFromGroup(conn.tenantId, conn.clientId, secret, g, entraObjectId);
            await auditService.log({ customerId, syncId: syncRecord._id, action: 'group_remove', correlationKey: key, details: { groupId: g } });
          }
        }

        await Employee.findOneAndUpdate({ customerId, correlationKey: key }, { status: 'inactive' });
        await auditService.log({ customerId, syncId: syncRecord._id, action: 'leaver', correlationKey: key, displayName: previousMap[key].displayName });
        leavers++;
      } catch (err) {
        errors.push(`Leaver ${key}: ${err.message}`);
        await auditService.log({ customerId, syncId: syncRecord._id, action: 'leaver', correlationKey: key, status: 'failed', errorMessage: err.message });
      }
    }

    // Save new snapshot
    await EmployeeSnapshot.create({ customerId, syncId: syncRecord._id, employees: incomingMap });

    // Update sync record
    syncRecord.status = errors.length === 0 ? 'completed' : 'failed';
    syncRecord.summary = { joiners, movers, leavers, errors: errors.length };
    syncRecord.errorMessages = errors;
    syncRecord.completedAt = new Date();
    await syncRecord.save();

    return syncRecord;
  } catch (err) {
    syncRecord.status = 'failed';
    syncRecord.errors = [err.message];
    syncRecord.completedAt = new Date();
    await syncRecord.save();
    throw err;
  }
};

module.exports = { preview, run };
