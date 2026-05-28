const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const userResponse = require('../utils/userResponse');

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const selectedRole = role || 'renter';

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    if (!['owner', 'renter'].includes(selectedRole)) {
      return res.status(400).json({ message: 'Register as owner or renter only.' });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: selectedRole,
      ownerStatus: selectedRole === 'owner' ? 'pending' : 'none'
    });

    const message =
      selectedRole === 'owner'
        ? 'Owner registered. Waiting for admin approval.'
        : 'Renter registered successfully.';

    res.status(201).json({
      message,
      token: generateToken(user._id),
      user: userResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({
      message: 'Login successful.',
      token: generateToken(user._id),
      user: userResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login };

