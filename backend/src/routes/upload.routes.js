const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { list, download } = require('../controllers/upload.controller');

router.use(protect);
router.get('/', list);
router.get('/:id/download', download);

module.exports = router;
