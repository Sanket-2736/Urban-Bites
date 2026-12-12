import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Import environment variables
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Import User model
import User from '../models/User.js';

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'ADMIN' });

    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.email);
      await mongoose.disconnect();
      return;
    }

    // Create admin user
    const adminData = {
      fullName: 'Admin User',
      email: 'admin@urbanbites.com',
      mobileNumber: '9876543210',
      password: 'Admin@123',
      role: 'ADMIN',
    };

    const admin = new User(adminData);
    await admin.save();

    console.log('Admin user created successfully!');
    console.log('Email:', adminData.email);
    console.log('Password:', adminData.password);
    console.log('');
    console.log('⚠️  IMPORTANT: Change the default admin password after first login!');

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error creating admin user:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

createAdmin();
