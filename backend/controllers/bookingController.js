const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Property = require('../models/Property');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const sendError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: error.message });
};

const createBooking = async (req, res) => {
  try {
    const { propertyId, startDate, endDate, message } = req.body;

    if (!propertyId || !startDate || !endDate) {
      return res.status(400).json({ message: 'Property, start date, and end date are required.' });
    }

    if (!isValidId(propertyId)) {
      return res.status(400).json({ message: 'Invalid property id.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Start date and end date must be valid dates.' });
    }

    if (end <= start) {
      return res.status(400).json({ message: 'End date must be after start date.' });
    }

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    if (property.status !== 'available') {
      return res.status(400).json({ message: 'Property is not available for booking.' });
    }

    const existingBooking = await Booking.findOne({
      property: property._id,
      renter: req.user._id,
      status: { $in: ['pending', 'approved', 'payment_submitted', 'booked'] }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'You already have an active booking for this property.' });
    }

    const booking = await Booking.create({
      property: property._id,
      renter: req.user._id,
      owner: property.owner,
      startDate: start,
      endDate: end,
      message
    });

    res.status(201).json({
      message: 'Booking request created successfully.',
      booking
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ renter: req.user._id })
      .populate('property', 'title city price status images virtualTourImages')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      count: bookings.length,
      bookings
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user._id })
      .populate('property', 'title city price status')
      .populate('renter', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      count: bookings.length,
      bookings
    });
  } catch (error) {
    sendError(res, error);
  }
};

const approveBooking = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking id.' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this owner.' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending booking can be approved.' });
    }

    const property = await Property.findById(booking.property);

    if (!property || property.status !== 'available') {
      return res.status(400).json({ message: 'Property is not available anymore.' });
    }

    booking.status = 'approved';
    property.status = 'reserved';

    await property.save();
    await booking.save();

    res.json({
      message: 'Booking approved. Property is now reserved.',
      booking
    });
  } catch (error) {
    sendError(res, error);
  }
};

const rejectBooking = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking id.' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this owner.' });
    }

    if (booking.status === 'booked') {
      return res.status(400).json({ message: 'Booked property cannot be rejected.' });
    }

    const property = await Property.findById(booking.property);

    booking.status = 'rejected';
    booking.paymentStatus = booking.paymentStatus === 'submitted' ? 'rejected' : booking.paymentStatus;

    if (property && property.status === 'reserved') {
      property.status = 'available';
      await property.save();
    }

    await booking.save();

    res.json({
      message: 'Booking rejected.',
      booking
    });
  } catch (error) {
    sendError(res, error);
  }
};

const uploadPaymentProof = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking id.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload payment proof.' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, renter: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this renter.' });
    }

    if (booking.status !== 'approved' && booking.status !== 'payment_submitted') {
      return res.status(400).json({ message: 'Booking must be approved before payment proof upload.' });
    }

    booking.status = 'payment_submitted';
    booking.paymentStatus = 'submitted';
    booking.paymentProof = {
      url: `/uploads/payment-proofs/${req.file.filename}`,
      fileName: req.file.filename,
      uploadedAt: new Date()
    };

    await booking.save();

    res.json({
      message: 'Payment proof uploaded successfully.',
      booking
    });
  } catch (error) {
    sendError(res, error);
  }
};

const confirmPayment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking id.' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this owner.' });
    }

    if (booking.status !== 'payment_submitted') {
      return res.status(400).json({ message: 'Payment proof has not been submitted yet.' });
    }

    const property = await Property.findById(booking.property);

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    booking.status = 'booked';
    booking.paymentStatus = 'verified';
    property.status = 'booked';

    await property.save();
    await booking.save();

    res.json({
      message: 'Payment confirmed. Property is now booked.',
      booking
    });
  } catch (error) {
    sendError(res, error);
  }
};

const rejectPayment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking id.' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this owner.' });
    }

    if (booking.status !== 'payment_submitted') {
      return res.status(400).json({ message: 'Payment proof has not been submitted yet.' });
    }

    booking.status = 'approved';
    booking.paymentStatus = 'rejected';
    booking.ownerNote = 'Payment proof rejected.';

    await booking.save();

    res.json({
      message: 'Payment proof rejected.',
      booking
    });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  approveBooking,
  rejectBooking,
  uploadPaymentProof,
  confirmPayment,
  rejectPayment
};
