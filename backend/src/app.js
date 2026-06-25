const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const errorMiddleware = require('./middleware/error.middleware');

const authRoutes = require('./routes/auth.routes');
const customerRoutes = require('./routes/customer.routes');
const employeeRoutes = require('./routes/employee.routes');
const syncRoutes = require('./routes/sync.routes');
const entraRoutes = require('./routes/entra.routes');
const auditRoutes = require('./routes/audit.routes');
const ruleRoutes = require('./routes/rule.routes');
const mappingRoutes = require('./routes/mapping.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const uploadRoutes = require('./routes/upload.routes');

const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/entra', entraRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/mapping', mappingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/uploads', uploadRoutes);

app.use(errorMiddleware);

module.exports = app;
