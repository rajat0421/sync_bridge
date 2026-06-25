const mongoose = require('mongoose');

const snapshotSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    syncId: { type: mongoose.Schema.Types.ObjectId, ref: 'SyncHistory' },
    employees: { type: mongoose.Schema.Types.Mixed, default: {} }, // { [correlationKey]: normalizedEmployee }
    takenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

snapshotSchema.index({ customerId: 1 });

module.exports = mongoose.model('EmployeeSnapshot', snapshotSchema);
