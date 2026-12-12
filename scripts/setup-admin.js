/**
 * Setup Script: Create Admin User
 * 
 * This script creates an admin user in the database using credentials from .env.local
 * 
 * Usage: node scripts/setup-admin.js
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

dotenv.config({ path: '.env.local' });

// Define User schema inline
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  mobileNumber: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['CUSTOMER', 'ADMIN'], default: 'CUSTOMER' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

async function setupAdmin() {
  try {
    // Validate environment variables
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminFullName = process.env.ADMIN_FULL_NAME || 'Admin User';
    const adminMobile = process.env.ADMIN_MOBILE || '9876543210';

    if (!adminEmail || !adminPassword) {
      console.error('❌ Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local');
      process.exit(1);
    }

    console.log('🔧 Setting up admin user...');
    console.log(`📧 Email: ${adminEmail}`);
    console.log(`👤 Name: ${adminFullName}`);
    console.log(`📱 Mobile: ${adminMobile}`);

    // Connect to MongoDB
    console.log('\n🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    console.log('\n🔍 Checking if admin user exists...');
    let existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });

    if (existingAdmin) {
      if (existingAdmin.role === 'ADMIN') {
        console.log(`✅ Admin user already exists: ${adminEmail}`);
        console.log('\nℹ️ To reset password, delete the existing user and run this script again.');
        process.exit(0);
      } else {
        console.log(`⚠️ User exists but is not admin. Upgrading to admin...`);
        existingAdmin.role = 'ADMIN';
        await existingAdmin.save();
        console.log('✅ User upgraded to ADMIN role');
        process.exit(0);
      }
    }

    // Hash password
    console.log('\n🔐 Hashing password...');
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || 10);
    const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);
    console.log('✅ Password hashed');

    // Create admin user
    console.log('\n👨‍💼 Creating admin user...');
    const adminUser = new User({
      fullName: adminFullName,
      email: adminEmail.toLowerCase(),
      mobileNumber: adminMobile,
      password: hashedPassword,
      role: 'ADMIN',
      isActive: true,
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');

    // Display credentials
    console.log('\n' + '='.repeat(50));
    console.log('🎉 ADMIN USER SETUP COMPLETE');
    console.log('='.repeat(50));
    console.log(`\n📧 Email:    ${adminEmail}`);
    console.log(`🔑 Password: ${adminPassword}`);
    console.log(`👤 Name:     ${adminFullName}`);
    console.log(`📱 Mobile:   ${adminMobile}`);
    console.log(`🛡️  Role:     ADMIN`);
    console.log('\n' + '='.repeat(50));
    console.log('🌐 Access admin dashboard at:');
    console.log('   http://localhost:3000/login');
    console.log('   Then select "Admin Login" tab');
    console.log('='.repeat(50) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up admin:', error.message);
    process.exit(1);
  }
}

setupAdmin();
