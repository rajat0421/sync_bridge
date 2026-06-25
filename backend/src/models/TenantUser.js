const mongoose = require('mongoose');

const tenantUserSchema = new mongoose.Schema(
  {
    userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    role:     { type: String, enum: ['admin', 'viewer'], default: 'viewer' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

tenantUserSchema.index({ userId: 1, tenantId: 1 }, { unique: true });

module.exports = mongoose.model('TenantUser', tenantUserSchema);
