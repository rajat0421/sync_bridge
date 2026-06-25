const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    correlationKey: { type: String, required: true }, // the value of the correlation field (e.g. email or employeeId)
    email: { type: String, lowercase: true, trim: true },
    displayName: { type: String },
    department: { type: String },
    jobTitle: { type: String },
    manager: { type: String },
    entraObjectId: { type: String, default: null }, // populated after first Entra sync
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    rawAttributes: { type: mongoose.Schema.Types.Mixed, default: {} }, // full mapped attribute set
  },
  { timestamps: true }
);

employeeSchema.index({ customerId: 1, correlationKey: 1 }, { unique: true });

module.exports = mongoose.model('Employee', employeeSchema);
