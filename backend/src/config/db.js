const mongoose = require('mongoose');
const { MONGO_URI } = require('./env');
const logger = require('./logger');

const connectDB = async () => {
  const conn = await mongoose.connect(MONGO_URI);
  logger.info(`MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
