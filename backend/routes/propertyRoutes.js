const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles, requireApprovedOwner } = require('../middleware/roleMiddleware');
const {
  createProperty,
  getProperties,
  getPropertyById,
  getMyProperties,
  updateProperty,
  deleteProperty
} = require('../controllers/propertyController');

const router = express.Router();

router.get('/', getProperties);
router.get('/my', protect, allowRoles('owner'), requireApprovedOwner, getMyProperties);
router.post('/', protect, allowRoles('owner'), requireApprovedOwner, createProperty);
router.get('/:id', getPropertyById);
router.put('/:id', protect, allowRoles('owner'), requireApprovedOwner, updateProperty);
router.delete('/:id', protect, allowRoles('owner'), requireApprovedOwner, deleteProperty);

module.exports = router;

