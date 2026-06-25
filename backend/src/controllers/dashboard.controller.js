const Employee = require('../models/Employee');
const SyncHistory = require('../models/SyncHistory');
const { success, error } = require('../utils/response');

const getStats = async (req, res, next) => {
  try {
    const { customerId } = req.query;
    if (!customerId) return error(res, 'customerId is required', 400);

    const [employeeCount, lastSync] = await Promise.all([
      Employee.countDocuments({ customerId, status: 'active' }),
      SyncHistory.findOne({ customerId, type: 'run', status: 'completed' }).sort({ createdAt: -1 }),
    ]);

    success(res, {
      employees: employeeCount,
      lastSync: lastSync ? lastSync.createdAt : null,
      joiners: lastSync?.summary?.joiners ?? 0,
      movers: lastSync?.summary?.movers ?? 0,
      leavers: lastSync?.summary?.leavers ?? 0,
    });
  } catch (err) { next(err); }
};

module.exports = { getStats };
