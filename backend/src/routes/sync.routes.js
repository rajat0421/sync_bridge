const express = require('express');
const { preview, run, history } = require('../controllers/sync.controller');
const { protect } = require('../middleware/auth.middleware');
const uploadMiddleware = require('../middleware/upload.middleware');

const router = express.Router();

router.use(protect);

router.post('/preview', uploadMiddleware.single('file'), preview);
router.post('/run', uploadMiddleware.single('file'), run);
router.get('/history', history);

module.exports = router;
