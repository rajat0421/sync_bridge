const express = require('express');
const { getAll } = require('../controllers/audit.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);
router.get('/', getAll);

module.exports = router;
