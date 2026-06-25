const { error } = require('../utils/response');

const permit = (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return error(res, 'Insufficient permissions', 403);
    }
    next();
  };

module.exports = { permit };
