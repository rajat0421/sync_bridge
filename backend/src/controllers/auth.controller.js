const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Customer = require('../models/Customer');
const TenantUser = require('../models/TenantUser');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const { success, error } = require('../utils/response');

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

const formatUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

const getTenantsForUser = async (user) => {
  if (user.role === 'superadmin') {
    return Customer.find({ isActive: true }).sort({ name: 1 });
  }
  const links = await TenantUser.find({ userId: user._id, isActive: true }).populate('tenantId');
  return links.map((l) => l.tenantId).filter(Boolean);
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // role is never accepted from request body — default is 'viewer'
    const user = await User.create({ name, email, password });
    const token = signToken(user._id);
    success(res, { token, user: formatUser(user), tenants: [] }, 'Registered', 201);
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return error(res, 'Email and password are required', 400);

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return error(res, 'Invalid credentials', 401);
    }

    const tenants = await getTenantsForUser(user);
    const token = signToken(user._id);
    success(res, { token, user: formatUser(user), tenants }, 'Logged in');
  } catch (err) { next(err); }
};

const me = async (req, res, next) => {
  try {
    const tenants = await getTenantsForUser(req.user);
    success(res, { user: formatUser(req.user), tenants });
  } catch (err) { next(err); }
};

const myTenants = async (req, res, next) => {
  try {
    const tenants = await getTenantsForUser(req.user);
    success(res, tenants);
  } catch (err) { next(err); }
};

module.exports = { register, login, me, myTenants };
