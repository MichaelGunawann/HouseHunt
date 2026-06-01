const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');
const {
  getPendingOwners,
  approveOwner,
  rejectOwner,
  getDashboardSummary,
  getAllBookings
} = require('../controllers/adminController');

const router = express.Router();

router.get('/dashboard', protect, allowRoles('admin'), getDashboardSummary);
router.get('/bookings', protect, allowRoles('admin'), getAllBookings);
router.get('/owners/pending', protect, allowRoles('admin'), getPendingOwners);
router.patch('/owners/:id/approve', protect, allowRoles('admin'), approveOwner);
router.patch('/owners/:id/reject', protect, allowRoles('admin'), rejectOwner);

module.exports = router;
