const syncService = require('../services/sync.service');
const SyncHistory = require('../models/SyncHistory');
const ExcelUpload = require('../models/ExcelUpload');
const { success, error } = require('../utils/response');

const preview = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);
    const { customerId } = req.body;
    if (!customerId) return error(res, 'customerId is required', 400);

    const result = await syncService.preview(customerId, req.file.path);

    await ExcelUpload.create({
      customerId,
      uploadedBy: req.user._id,
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      syncId: result.syncId,
      syncType: 'preview',
    });

    success(res, result);
  } catch (err) {
    next(err);
  }
};

const run = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);
    const { customerId } = req.body;
    if (!customerId) return error(res, 'customerId is required', 400);

    const result = await syncService.run(customerId, req.file.path, req.user._id);

    await ExcelUpload.create({
      customerId,
      uploadedBy: req.user._id,
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      syncId: result._id,
      syncType: 'run',
    });

    success(res, result, 'Sync completed');
  } catch (err) {
    next(err);
  }
};

const history = async (req, res, next) => {
  try {
    const { customerId, page = 1, limit = 20 } = req.query;
    if (!customerId) return error(res, 'customerId is required', 400);

    const records = await SyncHistory.find({ customerId, type: 'run' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('triggeredBy', 'name email');

    const total = await SyncHistory.countDocuments({ customerId, type: 'run' });
    success(res, { records, total, page: Number(page), limit: Number(limit) });
  } catch (err) { next(err); }
};

module.exports = { preview, run, history };
