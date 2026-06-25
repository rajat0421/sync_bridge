const Customer = require('../models/Customer');
const User = require('../models/User');
const TenantUser = require('../models/TenantUser');
const { success, error } = require('../utils/response');

// ── Tenant CRUD (superadmin only) ────────────────────────────────────────────

const getAll = async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    success(res, customers);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return error(res, 'Customer not found', 404);
    success(res, customer);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const customer = await Customer.create(req.body);
    success(res, customer, 'Tenant created', 201);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!customer) return error(res, 'Customer not found', 404);
    success(res, customer, 'Tenant updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!customer) return error(res, 'Customer not found', 404);
    success(res, null, 'Tenant deactivated');
  } catch (err) { next(err); }
};

// ── Member management (superadmin only) ──────────────────────────────────────

const getMembers = async (req, res, next) => {
  try {
    const members = await TenantUser.find({ tenantId: req.params.id, isActive: true })
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });
    success(res, members);
  } catch (err) { next(err); }
};

const addMember = async (req, res, next) => {
  try {
    const { email, role = 'viewer' } = req.body;
    if (!email) return error(res, 'email is required', 400);

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return error(res, 'No account found with that email. The user must register first.', 404);

    const existing = await TenantUser.findOne({ userId: user._id, tenantId: req.params.id });
    if (existing) {
      if (existing.isActive) return error(res, 'User already has access to this tenant', 409);
      // Re-activate if previously removed
      existing.isActive = true;
      existing.role = role;
      await existing.save();
      return success(res, { tenantUser: existing, user: { id: user._id, name: user.name, email: user.email } }, 'Access restored');
    }

    const tenantUser = await TenantUser.create({ userId: user._id, tenantId: req.params.id, role });
    success(res, { tenantUser, user: { id: user._id, name: user.name, email: user.email } }, 'User added to tenant', 201);
  } catch (err) { next(err); }
};

const removeMember = async (req, res, next) => {
  try {
    await TenantUser.findOneAndUpdate(
      { userId: req.params.userId, tenantId: req.params.id },
      { isActive: false }
    );
    success(res, null, 'User removed from tenant');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove, getMembers, addMember, removeMember };
