const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');
const {
  createSupportTicket,
  getMySupportTickets,
  getAllSupportTickets,
  updateSupportTicketStatus,
  replySupportTicket,
  userReplySupportTicket
} = require('../controllers/supportTicketController');

const router = express.Router();

router.post('/', protect, createSupportTicket);
router.get('/my', protect, getMySupportTickets);
router.get('/admin', protect, allowRoles('admin'), getAllSupportTickets);
router.patch('/:id/status', protect, allowRoles('admin'), updateSupportTicketStatus);
router.patch('/:id/reply', protect, allowRoles('admin'), replySupportTicket);
router.patch('/:id/user-reply', protect, userReplySupportTicket);

module.exports = router;
