const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');
const {
  getPendingOwners,
  approveOwner,
  rejectOwner
} = require('../controllers/adminController');

const router = express.Router();

router.get('/owners/pending', protect, allowRoles('admin'), getPendingOwners);
router.patch('/owners/:id/approve', protect, allowRoles('admin'), approveOwner);
router.patch('/owners/:id/reject', protect, allowRoles('admin'), rejectOwner);

module.exports = router;

