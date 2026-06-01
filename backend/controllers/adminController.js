const User = require('../models/User');
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const SupportTicket = require('../models/SupportTicket');
const userResponse = require('../utils/userResponse');

const getPendingOwners = async (req, res) => {
  try {
    const owners = await User.find({ role: 'owner', ownerStatus: 'pending' }).sort({
      createdAt: -1
    });

    res.json({
      count: owners.length,
      owners: owners.map(userResponse)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOwnerStatus = async (req, res, ownerStatus) => {
  try {
    const owner = await User.findOne({ _id: req.params.id, role: 'owner' });

    if (!owner) {
      return res.status(404).json({ message: 'Owner not found.' });
    }

    owner.ownerStatus = ownerStatus;
    await owner.save();

    res.json({
      message: `Owner ${ownerStatus}.`,
      owner: userResponse(owner)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveOwner = (req, res) => {
  updateOwnerStatus(req, res, 'approved');
};

const rejectOwner = (req, res) => {
  updateOwnerStatus(req, res, 'rejected');
};

const getDashboardSummary = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalOwners,
      approvedOwners,
      pendingOwners,
      totalRenters,
      totalProperties,
      availableProperties,
      reservedProperties,
      bookedProperties,
      totalBookings,
      pendingBookings,
      approvedBookings,
      paymentSubmittedBookings,
      bookedBookings,
      rejectedBookings,
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'owner' }),
      User.countDocuments({ role: 'owner', ownerStatus: 'approved' }),
      User.countDocuments({ role: 'owner', ownerStatus: 'pending' }),
      User.countDocuments({ role: 'renter' }),
      Property.countDocuments(),
      Property.countDocuments({ status: 'available' }),
      Property.countDocuments({ status: 'reserved' }),
      Property.countDocuments({ status: 'booked' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'approved' }),
      Booking.countDocuments({ status: 'payment_submitted' }),
      Booking.countDocuments({ status: 'booked' }),
      Booking.countDocuments({ status: 'rejected' }),
      SupportTicket.countDocuments(),
      SupportTicket.countDocuments({ status: 'open' }),
      SupportTicket.countDocuments({ status: 'in_progress' }),
      SupportTicket.countDocuments({ status: 'resolved' })
    ]);

    res.json({
      users: {
        total: totalUsers,
        admins: totalAdmins,
        owners: totalOwners,
        approvedOwners,
        pendingOwners,
        renters: totalRenters
      },
      properties: {
        total: totalProperties,
        available: availableProperties,
        reserved: reservedProperties,
        booked: bookedProperties
      },
      bookings: {
        total: totalBookings,
        pending: pendingBookings,
        approved: approvedBookings,
        paymentSubmitted: paymentSubmittedBookings,
        booked: bookedBookings,
        rejected: rejectedBookings
      },
      supportTickets: {
        total: totalTickets,
        open: openTickets,
        inProgress: inProgressTickets,
        resolved: resolvedTickets
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('property', 'title city price status')
      .populate('renter', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      count: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPendingOwners,
  approveOwner,
  rejectOwner,
  getDashboardSummary,
  getAllBookings
};
