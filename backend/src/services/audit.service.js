const AuditLog = require('../models/AuditLog');

const log = async ({ customerId, syncId, action, correlationKey, displayName, details, status = 'success', errorMessage }) => {
  return AuditLog.create({ customerId, syncId, action, correlationKey, displayName, details, status, errorMessage });
};

module.exports = { log };
