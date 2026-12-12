import { connectDB } from '@/lib/db';
import { generateToken, setTokenCookie } from '@/lib/jwt';
import {
  validateEmail,
  validatePassword,
  validateMobileNumber,
  validateFullName,
  sanitizeInput,
} from '@/lib/validation';
import User from '@/models/User';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    await connectDB();

    const { fullName, email, mobileNumber, password, confirmPassword } =
      await request.json();

    // Validate all fields
    if (!fullName || !email || !mobileNumber || !password || !confirmPassword) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate full name
    if (!validateFullName(fullName)) {
      return NextResponse.json(
        { error: 'Please provide a valid full name' },
        { status: 400 }
      );
    }

    // Validate email
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      );
    }

    // Validate mobile number
    if (!validateMobileNumber(mobileNumber)) {
      return NextResponse.json(
        { error: 'Please provide a valid 10-digit mobile number' },
        { status: 400 }
      );
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: passwordValidation.error },
        { status: 400 }
      );
    }

    // Check password match
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { mobileNumber },
      ],
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email or mobile number already registered' },
        { status: 409 }
      );
    }

    // Create new user
    const newUser = new User({
      fullName: sanitizeInput(fullName),
      email: email.toLowerCase(),
      mobileNumber: sanitizeInput(mobileNumber),
      password,
      role: 'CUSTOMER',
    });

    await newUser.save();

    // Generate JWT token
    const token = generateToken({
      userId: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
    });

    // Set token in cookie
    await setTokenCookie(token);

    // Return user data (without password)
    return NextResponse.json(
      {
        message: 'User registered successfully',
        user: {
          id: newUser._id.toString(),
          fullName: newUser.fullName,
          email: newUser.email,
          mobileNumber: newUser.mobileNumber,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}
