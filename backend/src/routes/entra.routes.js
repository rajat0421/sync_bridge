const express = require('express');
const { connect, getStatus, testConnection, listUsers, getUser } = require('../controllers/entra.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.post('/connect', connect);
router.get('/status/:customerId', getStatus);
router.post('/test/:customerId', testConnection);
router.get('/users/:customerId', listUsers);
router.get('/users/:customerId/:userId', getUser);

module.exports = router;
