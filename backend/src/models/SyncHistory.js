const mongoose = require('mongoose');

const syncHistorySchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    triggeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    type: { type: String, enum: ['preview', 'run'], required: true },
    summary: {
      joiners: { type: Number, default: 0 },
      movers: { type: Number, default: 0 },
      leavers: { type: Number, default: 0 },
      errors: { type: Number, default: 0 },
    },
    errorMessages: [{ type: String }],
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SyncHistory', syncHistorySchema);
