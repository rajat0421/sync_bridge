const ExcelUpload = require('../models/ExcelUpload');
const TenantUser = require('../models/TenantUser');
const { success, error } = require('../utils/response');
const fs = require('fs');

const list = async (req, res, next) => {
  try {
    const { customerId, page = 1, limit = 20 } = req.query;
    if (!customerId) return error(res, 'customerId is required', 400);

    const uploads = await ExcelUpload.find({ customerId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('uploadedBy', 'name email')
      .populate('syncId', 'status summary completedAt');

    const total = await ExcelUpload.countDocuments({ customerId });
    success(res, { uploads, total, page: Number(page), limit: Number(limit) });
  } catch (err) { next(err); }
};

const download = async (req, res, next) => {
  try {
    const upload = await ExcelUpload.findById(req.params.id);
    if (!upload) return error(res, 'Upload not found', 404);

    if (req.user.role !== 'superadmin') {
      const access = await TenantUser.findOne({ userId: req.user._id, tenantId: upload.customerId, isActive: true });
      if (!access) return error(res, 'Access denied', 403);
    }

    if (!fs.existsSync(upload.filePath)) {
      return error(res, 'File no longer available on disk', 410);
    }

    res.download(upload.filePath, upload.originalName);
  } catch (err) { next(err); }
};

module.exports = { list, download };
