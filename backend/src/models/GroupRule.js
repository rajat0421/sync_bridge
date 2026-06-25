const mongoose = require('mongoose');

const groupRuleSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    department: { type: String, required: true, trim: true },
    groups: [{ type: String, trim: true }], // Entra group display names or IDs
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

groupRuleSchema.index({ customerId: 1, department: 1 }, { unique: true });

module.exports = mongoose.model('GroupRule', groupRuleSchema);
