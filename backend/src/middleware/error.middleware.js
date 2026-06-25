const logger = require('../config/logger');
const { error } = require('../utils/response');

const errorMiddleware = (err, req, res, next) => {
  logger.error(err.message, { stack: err.stack });

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return error(res, 'Validation failed', 400, details);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return error(res, `${field} already exists`, 409);
  }

  if (err.name === 'CastError') {
    return error(res, 'Invalid ID format', 400);
  }

  return error(res, err.message || 'Internal server error', err.statusCode || 500);
};

module.exports = errorMiddleware;
