const mongoose = require('mongoose');

const excelUploadSchema = new mongoose.Schema(
  {
    customerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    uploadedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    originalName:    { type: String, required: true },
    storedFilename:  { type: String, required: true },
    filePath:        { type: String, required: true },
    fileSize:        { type: Number },
    syncId:          { type: mongoose.Schema.Types.ObjectId, ref: 'SyncHistory', default: null },
    syncType:        { type: String, enum: ['preview', 'run', null], default: null },
  },
  { timestamps: true }
);

excelUploadSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('ExcelUpload', excelUploadSchema);
