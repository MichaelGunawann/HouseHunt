const User = require('../models/User');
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

module.exports = { getPendingOwners, approveOwner, rejectOwner };

