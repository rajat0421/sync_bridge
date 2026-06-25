const EntraConnection = require('../models/EntraConnection');
const { encrypt, decrypt } = require('../utils/encrypt');
const graphService = require('../services/graph.service');
const { success, error } = require('../utils/response');

const connect = async (req, res, next) => {
  try {
    const { customerId, tenantId, clientId, clientSecret } = req.body;
    const encrypted = encrypt(clientSecret);

    const conn = await EntraConnection.findOneAndUpdate(
      { customerId },
      { tenantId, clientId, clientSecret: encrypted, isActive: true },
      { upsert: true, new: true, runValidators: true }
    );

    success(res, { id: conn._id, customerId, tenantId, clientId, isActive: conn.isActive }, 'Entra connection saved', 201);
  } catch (err) { next(err); }
};

const getStatus = async (req, res, next) => {
  try {
    const conn = await EntraConnection.findOne({ customerId: req.params.customerId });
    if (!conn) return error(res, 'No Entra connection found', 404);
    success(res, {
      customerId: conn.customerId,
      tenantId: conn.tenantId,
      clientId: conn.clientId,
      isActive: conn.isActive,
      lastTestedAt: conn.lastTestedAt,
      lastTestStatus: conn.lastTestStatus,
    });
  } catch (err) { next(err); }
};

const testConnection = async (req, res, next) => {
  try {
    const conn = await EntraConnection.findOne({ customerId: req.params.customerId });
    if (!conn) return error(res, 'No Entra connection found', 404);

    const secret = decrypt(conn.clientSecret);
    const result = await graphService.testConnection(conn.tenantId, conn.clientId, secret);

    conn.lastTestedAt = new Date();
    conn.lastTestStatus = result.ok ? 'success' : 'failed';
    await conn.save();

    if (!result.ok) return error(res, `Connection test failed: ${result.error}`, 400);
    success(res, { status: 'success', testedAt: conn.lastTestedAt });
  } catch (err) { next(err); }
};

const listUsers = async (req, res, next) => {
  try {
    const conn = await EntraConnection.findOne({ customerId: req.params.customerId, isActive: true });
    if (!conn) return error(res, 'No active Entra connection found', 404);
    const secret = decrypt(conn.clientSecret);
    const data = await graphService.listUsers(conn.tenantId, conn.clientId, secret);
    success(res, data);
  } catch (err) { next(err); }
};

const getUser = async (req, res, next) => {
  try {
    const conn = await EntraConnection.findOne({ customerId: req.params.customerId, isActive: true });
    if (!conn) return error(res, 'No active Entra connection found', 404);
    const secret = decrypt(conn.clientSecret);
    const data = await graphService.getUser(conn.tenantId, conn.clientId, secret, req.params.userId);
    success(res, data);
  } catch (err) { next(err); }
};

module.exports = { connect, getStatus, testConnection, listUsers, getUser };
