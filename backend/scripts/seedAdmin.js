const path = require('path');
const dotenv = require('dotenv');

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '..', '.env'), quiet: true });
dotenv.config({ quiet: true });

const seedAdmin = async () => {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME || 'HouseHunt Admin';
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in .env');
    }

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      existingAdmin.name = name;
      existingAdmin.password = password;
      existingAdmin.role = 'admin';
      existingAdmin.ownerStatus = 'none';
      await existingAdmin.save();
      console.log('Admin updated:', email);
      return;
    }

    await User.create({
      name,
      email,
      password,
      role: 'admin',
      ownerStatus: 'none'
    });

    console.log('Admin created:', email);
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
