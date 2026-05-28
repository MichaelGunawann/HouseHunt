const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles, requireApprovedOwner } = require('../middleware/roleMiddleware');
const userResponse = require('../utils/userResponse');

const router = express.Router();

router.get('/me', protect, (req, res) => {
  res.json({ user: userResponse(req.user) });
});

router.get('/admin-only', protect, allowRoles('admin'), (req, res) => {
  res.json({ message: 'Welcome admin.' });
});

router.get('/owner-only', protect, allowRoles('owner'), requireApprovedOwner, (req, res) => {
  res.json({ message: 'Welcome approved owner.' });
});

router.get('/renter-only', protect, allowRoles('renter'), (req, res) => {
  res.json({ message: 'Welcome renter.' });
});

module.exports = router;

