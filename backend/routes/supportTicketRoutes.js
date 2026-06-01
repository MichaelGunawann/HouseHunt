const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');
const {
  createSupportTicket,
  getMySupportTickets,
  getAllSupportTickets,
  updateSupportTicketStatus,
  replySupportTicket
} = require('../controllers/supportTicketController');

const router = express.Router();

router.post('/', protect, createSupportTicket);
router.get('/my', protect, getMySupportTickets);
router.get('/admin', protect, allowRoles('admin'), getAllSupportTickets);
router.patch('/:id/status', protect, allowRoles('admin'), updateSupportTicketStatus);
router.patch('/:id/reply', protect, allowRoles('admin'), replySupportTicket);

module.exports = router;

