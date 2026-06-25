const mongoose = require('mongoose');

const mappingEntrySchema = new mongoose.Schema(
  {
    excelColumn: { type: String, required: true },
    entraField: { type: String, required: true },
    isCorrelationKey: { type: Boolean, default: false },
    isRequired: { type: Boolean, default: false },
  },
  { _id: false }
);

const attributeMappingSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, unique: true },
    mappings: { type: [mappingEntrySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AttributeMapping', attributeMappingSchema);
