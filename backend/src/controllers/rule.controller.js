const GroupRule = require('../models/GroupRule');
const { success, error } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const { customerId } = req.query;
    if (!customerId) return error(res, 'customerId is required', 400);
    const rules = await GroupRule.find({ customerId, isActive: true }).sort({ department: 1 });
    success(res, rules);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const rule = await GroupRule.create(req.body);
    success(res, rule, 'Rule created', 201);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const rule = await GroupRule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!rule) return error(res, 'Rule not found', 404);
    success(res, rule, 'Rule updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await GroupRule.findByIdAndUpdate(req.params.id, { isActive: false });
    success(res, null, 'Rule deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, create, update, remove };
