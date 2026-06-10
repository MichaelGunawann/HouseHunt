const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles, requireApprovedOwner } = require('../middleware/roleMiddleware');
const { uploadPaymentProof } = require('../middleware/uploadMiddleware');
const {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  approveBooking,
  rejectBooking,
  uploadPaymentProof: uploadPaymentProofController,
  confirmPayment,
  rejectPayment
} = require('../controllers/bookingController');

const router = express.Router();

router.post('/', protect, allowRoles('renter'), createBooking);
router.get('/my', protect, allowRoles('renter'), getMyBookings);
router.get('/owner', protect, allowRoles('owner'), requireApprovedOwner, getOwnerBookings);
router.patch('/:id/approve', protect, allowRoles('owner'), requireApprovedOwner, approveBooking);
router.patch('/:id/reject', protect, allowRoles('owner'), requireApprovedOwner, rejectBooking);
router.post('/:id/payment-proof', protect, allowRoles('renter'), uploadPaymentProof, uploadPaymentProofController);
router.patch('/:id/confirm-payment', protect, allowRoles('owner'), requireApprovedOwner, confirmPayment);
router.patch('/:id/reject-payment', protect, allowRoles('owner'), requireApprovedOwner, rejectPayment);

module.exports = router;
