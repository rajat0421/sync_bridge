const AuditLog = require('../models/AuditLog');
const { success, error } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const { customerId, syncId, action, page = 1, limit = 50 } = req.query;
    if (!customerId) return error(res, 'customerId is required', 400);

    const filter = { customerId };
    if (syncId) filter.syncId = syncId;
    if (action) filter.action = action;

    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await AuditLog.countDocuments(filter);
    success(res, { logs, total, page: Number(page), limit: Number(limit) });
  } catch (err) { next(err); }
};

module.exports = { getAll };
