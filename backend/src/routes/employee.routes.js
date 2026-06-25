const express = require('express');
const { getAll, getOne, upload, remove, sampleExcel } = require('../controllers/employee.controller');
const { protect } = require('../middleware/auth.middleware');
const uploadMiddleware = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/sample', sampleExcel); // public — no auth needed for static sample file

router.use(protect);

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/upload', uploadMiddleware.single('file'), upload);
router.delete('/:id', remove);

module.exports = router;
