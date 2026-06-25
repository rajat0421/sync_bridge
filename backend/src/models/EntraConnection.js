const mongoose = require('mongoose');

const entraConnectionSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, unique: true },
    tenantId: { type: String, required: true },
    clientId: { type: String, required: true },
    clientSecret: { type: String, required: true }, // stored AES-256 encrypted
    isActive: { type: Boolean, default: true },
    lastTestedAt: { type: Date },
    lastTestStatus: { type: String, enum: ['success', 'failed', null], default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EntraConnection', entraConnectionSchema);
