const express = require('express');
const { getAll, getOne, create, update, remove, getMembers, addMember, removeMember } = require('../controllers/customer.controller');
const { protect } = require('../middleware/auth.middleware');
const { permit } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);

// Tenant CRUD — superadmin only
router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', permit('superadmin'), create);
router.put('/:id', permit('superadmin'), update);
router.delete('/:id', permit('superadmin'), remove);

// Member management — superadmin only
router.get('/:id/members', permit('superadmin'), getMembers);
router.post('/:id/members', permit('superadmin'), addMember);
router.delete('/:id/members/:userId', permit('superadmin'), removeMember);

module.exports = router;
