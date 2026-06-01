const express = require('express');
const protect = require('../middleware/authMiddleware');
const { allowRoles, requireApprovedOwner } = require('../middleware/roleMiddleware');
const { uploadPropertyImages, uploadVirtualTourImages } = require('../middleware/uploadMiddleware');
const {
  createProperty,
  getProperties,
  getPropertyById,
  getMyProperties,
  addPropertyImages,
  addVirtualTourImages,
  updateProperty,
  deleteProperty
} = require('../controllers/propertyController');

const router = express.Router();

router.get('/', getProperties);
router.get('/my', protect, allowRoles('owner'), requireApprovedOwner, getMyProperties);
router.post('/', protect, allowRoles('owner'), requireApprovedOwner, createProperty);
router.post('/:id/images', protect, allowRoles('owner'), requireApprovedOwner, uploadPropertyImages, addPropertyImages);
router.post('/:id/virtual-tour', protect, allowRoles('owner'), requireApprovedOwner, uploadVirtualTourImages, addVirtualTourImages);
router.get('/:id', getPropertyById);
router.put('/:id', protect, allowRoles('owner'), requireApprovedOwner, updateProperty);
router.delete('/:id', protect, allowRoles('owner'), requireApprovedOwner, deleteProperty);

module.exports = router;
