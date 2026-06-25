const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    syncId: { type: mongoose.Schema.Types.ObjectId, ref: 'SyncHistory' },
    action: { type: String, enum: ['joiner', 'mover', 'leaver', 'entra_create', 'entra_update', 'entra_disable', 'group_add', 'group_remove'], required: true },
    correlationKey: { type: String },
    displayName: { type: String },
    details: { type: mongoose.Schema.Types.Mixed },
    status: { type: String, enum: ['success', 'failed', 'skipped'], default: 'success' },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
