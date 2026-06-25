const express = require('express');
const { detect, save, get } = require('../controllers/mapping.controller');
const { protect } = require('../middleware/auth.middleware');
const uploadMiddleware = require('../middleware/upload.middleware');

const router = express.Router();

router.use(protect);

router.post('/detect', uploadMiddleware.single('file'), detect);
router.post('/save', save);
router.get('/:customerId', get);

module.exports = router;
