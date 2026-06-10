const mongoose = require('mongoose');
const SupportTicket = require('../models/SupportTicket');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const sendError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: error.message });
};

const createSupportTicket = async (req, res) => {
  try {
    const { subject, message, category } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required.' });
    }

    const ticket = await SupportTicket.create({
      user: req.user._id,
      subject,
      message,
      category: category || 'other'
    });

    res.status(201).json({
      message: 'Support ticket created successfully.',
      ticket
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getMySupportTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.json({
      count: tickets.length,
      tickets
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getAllSupportTickets = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    const tickets = await SupportTicket.find(filter)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    res.json({
      count: tickets.length,
      tickets
    });
  } catch (error) {
    sendError(res, error);
  }
};

const updateSupportTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid ticket id.' });
    }

    if (!['open', 'in_progress', 'resolved', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid ticket status.' });
    }

    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email role');

    if (!ticket) {
      return res.status(404).json({ message: 'Support ticket not found.' });
    }

    res.json({
      message: 'Support ticket status updated.',
      ticket
    });
  } catch (error) {
    sendError(res, error);
  }
};

const replySupportTicket = async (req, res) => {
  try {
    const { adminReply, status } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid ticket id.' });
    }

    if (!adminReply) {
      return res.status(400).json({ message: 'Admin reply is required.' });
    }

    const updateData = { adminReply };

    if (status) {
      if (!['open', 'in_progress', 'resolved', 'closed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid ticket status.' });
      }

      updateData.status = status;
    }

    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('user', 'name email role');

    if (!ticket) {
      return res.status(404).json({ message: 'Support ticket not found.' });
    }

    res.json({
      message: 'Support ticket replied.',
      ticket
    });
  } catch (error) {
    sendError(res, error);
  }
};

const userReplySupportTicket = async (req, res) => {
  try {
    const { userReply } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid ticket id.' });
    }

    if (!userReply) {
      return res.status(400).json({ message: 'Reply is required.' });
    }

    const ticket = await SupportTicket.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { userReply, status: 'in_progress' },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({ message: 'Support ticket not found for this user.' });
    }

    res.json({
      message: 'Support ticket reply sent.',
      ticket
    });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  createSupportTicket,
  getMySupportTickets,
  getAllSupportTickets,
  updateSupportTicketStatus,
  replySupportTicket,
  userReplySupportTicket
};
