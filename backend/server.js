const app = require('./src/app');
const connectDB = require('./src/config/db');
const { PORT } = require('./src/config/env');
const logger = require('./src/config/logger');

connectDB()
  .then(() => {
    app.listen(PORT, () => logger.info(`Sync Bridge API running on port ${PORT}`));
  })
  .catch((err) => {
    logger.error('Failed to connect to MongoDB', { stack: err.stack });
    process.exit(1);
  });
