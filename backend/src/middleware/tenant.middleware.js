const Customer = require('../models/Customer');
const TenantUser = require('../models/TenantUser');
const { error } = require('../utils/response');

/**
 * Validates the customerId and confirms the requesting user has access to it.
 * Superadmins bypass the per-tenant access check.
 */
const resolveTenant = async (req, res, next) => {
  const customerId = req.params.customerId || req.body.customerId || req.query.customerId;
  if (!customerId) return error(res, 'customerId is required', 400);

  const customer = await Customer.findById(customerId);
  if (!customer || !customer.isActive) return error(res, 'Tenant not found', 404);

  if (req.user.role !== 'superadmin') {
    const access = await TenantUser.findOne({ userId: req.user._id, tenantId: customerId, isActive: true });
    if (!access) return error(res, 'You do not have access to this tenant', 403);
  }

  req.customer = customer;
  next();
};

module.exports = { resolveTenant };
