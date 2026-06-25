const AttributeMapping = require('../models/AttributeMapping');
const excelService = require('../services/excel.service');
const { success, error } = require('../utils/response');
const fs = require('fs');

const detect = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);
    const { columns } = excelService.parse(req.file.path);
    fs.unlinkSync(req.file.path);
    success(res, { columns });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    next(err);
  }
};

const save = async (req, res, next) => {
  try {
    const { customerId, mappings } = req.body;
    if (!customerId || !Array.isArray(mappings)) {
      return error(res, 'customerId and mappings[] are required', 400);
    }

    const attrMapping = await AttributeMapping.findOneAndUpdate(
      { customerId },
      { mappings },
      { upsert: true, new: true, runValidators: true }
    );
    success(res, attrMapping, 'Mapping saved');
  } catch (err) { next(err); }
};

const get = async (req, res, next) => {
  try {
    const mapping = await AttributeMapping.findOne({ customerId: req.params.customerId });
    if (!mapping) return error(res, 'No mapping found for this customer', 404);
    success(res, mapping);
  } catch (err) { next(err); }
};

module.exports = { detect, save, get };
