const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Property = require('../models/Property');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const hasInvalidNumber = (data, fields) => {
  return fields.some((field) => data[field] !== undefined && Number.isNaN(data[field]));
};

const hasInvalidRupiahPrice = (price) => {
  return price !== undefined && (!Number.isInteger(price) || price < 100000 || price % 100000 !== 0);
};

const validPricePeriods = ['week', 'month', 'year'];

const sendError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: error.message });
};

const cleanPropertyData = (body = {}) => {
  const data = {};
  const fields = [
    'title',
    'description',
    'address',
    'city',
    'price',
    'pricePeriod',
    'propertyType',
    'bedrooms',
    'bathrooms',
    'amenities'
  ];

  fields.forEach((field) => {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  });

  if (data.price !== undefined) {
    data.price = Number(data.price);
  }

  if (data.bedrooms !== undefined) {
    data.bedrooms = Number(data.bedrooms);
  }

  if (data.bathrooms !== undefined) {
    data.bathrooms = Number(data.bathrooms);
  }

  if (data.amenities !== undefined && !Array.isArray(data.amenities)) {
    data.amenities = [String(data.amenities)];
  }

  return data;
};

const createProperty = async (req, res) => {
  try {
    const data = cleanPropertyData(req.body);

    if (!data.title || !data.description || !data.address || !data.city || data.price === undefined) {
      return res.status(400).json({
        message: 'Title, description, address, city, and price are required.'
      });
    }

    if (hasInvalidNumber(data, ['price', 'bedrooms', 'bathrooms'])) {
      return res.status(400).json({ message: 'Price, bedrooms, and bathrooms must be numbers.' });
    }

    if (hasInvalidRupiahPrice(data.price)) {
      return res.status(400).json({ message: 'Price must be at least 100000 and in multiples of 100000.' });
    }

    const property = await Property.create({
      ...data,
      owner: req.user._id
    });

    res.status(201).json({
      message: 'Property created successfully.',
      property
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getProperties = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, pricePeriod, propertyType } = req.query;
    const filter = { status: 'available' };

    if (city) {
      filter.city = { $regex: city, $options: 'i' };
    }

    if (propertyType) {
      filter.propertyType = propertyType;
    }

    if (pricePeriod) {
      if (!validPricePeriods.includes(pricePeriod)) {
        return res.status(400).json({ message: 'Price period must be week, month, or year.' });
      }

      filter.pricePeriod = pricePeriod;
    }

    if (minPrice || maxPrice) {
      const min = minPrice ? Number(minPrice) : undefined;
      const max = maxPrice ? Number(maxPrice) : undefined;

      if (Number.isNaN(min) || Number.isNaN(max)) {
        return res.status(400).json({ message: 'Price filter must be a number.' });
      }

      filter.price = {};

      if (min !== undefined) {
        filter.price.$gte = min;
      }

      if (max !== undefined) {
        filter.price.$lte = max;
      }
    }

    const properties = await Property.find(filter)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      count: properties.length,
      properties
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getPropertyById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id.' });
    }

    const property = await Property.findById(req.params.id).populate('owner', 'name email');

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    res.json({ property });
  } catch (error) {
    sendError(res, error);
  }
};

const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 });

    res.json({
      count: properties.length,
      properties
    });
  } catch (error) {
    sendError(res, error);
  }
};

const addPropertyImages = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id.' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload at least one image.' });
    }

    const property = await Property.findOne({ _id: req.params.id, owner: req.user._id });

    if (!property) {
      return res.status(404).json({ message: 'Property not found for this owner.' });
    }

    const images = req.files.map((file) => ({
      url: `/uploads/property-images/${file.filename}`,
      fileName: file.filename
    }));

    property.images.push(...images);
    await property.save();

    res.json({
      message: 'Property images uploaded successfully.',
      images: property.images,
      property
    });
  } catch (error) {
    sendError(res, error);
  }
};

const addVirtualTourImages = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id.' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload at least one tour image.' });
    }

    const property = await Property.findOne({ _id: req.params.id, owner: req.user._id });

    if (!property) {
      return res.status(404).json({ message: 'Property not found for this owner.' });
    }

    const tourImages = req.files.map((file) => ({
      url: `/uploads/virtual-tour/${file.filename}`,
      fileName: file.filename
    }));

    property.virtualTourImages.push(...tourImages);
    await property.save();

    res.json({
      message: 'Virtual tour images uploaded successfully.',
      virtualTourImages: property.virtualTourImages,
      property
    });
  } catch (error) {
    sendError(res, error);
  }
};

const updateProperty = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id.' });
    }

    const data = cleanPropertyData(req.body);

    if (hasInvalidNumber(data, ['price', 'bedrooms', 'bathrooms'])) {
      return res.status(400).json({ message: 'Price, bedrooms, and bathrooms must be numbers.' });
    }

    if (hasInvalidRupiahPrice(data.price)) {
      return res.status(400).json({ message: 'Price must be at least 100000 and in multiples of 100000.' });
    }

    const property = await Property.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      data,
      { new: true, runValidators: true }
    );

    if (!property) {
      return res.status(404).json({ message: 'Property not found for this owner.' });
    }

    res.json({
      message: 'Property updated successfully.',
      property
    });
  } catch (error) {
    sendError(res, error);
  }
};

const deleteProperty = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid property id.' });
    }

    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found for this owner.' });
    }

    const activeBooking = await Booking.exists({
      property: property._id,
      status: { $in: ['pending', 'approved', 'payment_submitted', 'booked'] }
    });

    if (activeBooking) {
      return res.status(400).json({ message: 'Property cannot be deleted while it has active bookings.' });
    }

    await Property.deleteOne({ _id: property._id });

    res.json({ message: 'Property deleted successfully.' });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  createProperty,
  getProperties,
  getPropertyById,
  getMyProperties,
  addPropertyImages,
  addVirtualTourImages,
  updateProperty,
  deleteProperty
};
