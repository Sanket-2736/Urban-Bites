import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import CafeSettings from '@/models/CafeSettings';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/cafe-settings
 * Get cafe settings
 */
export async function GET(request) {
  try {
    await requireAdmin();
    await connectDB();

    let settings = await CafeSettings.findOne({}).lean();

    if (!settings) {
      // Create default settings if none exist
      const defaultSettings = new CafeSettings({
        cafeName: 'Urban Bites Cafe',
        cafeDescription: 'Welcome to Urban Bites - Your favorite food destination',
        openingHours: {
          monday: { open: '09:00', close: '21:00' },
          tuesday: { open: '09:00', close: '21:00' },
          wednesday: { open: '09:00', close: '21:00' },
          thursday: { open: '09:00', close: '21:00' },
          friday: { open: '09:00', close: '22:00' },
          saturday: { open: '10:00', close: '22:00' },
          sunday: { open: '10:00', close: '21:00' },
        },
      });

      await defaultSettings.save();
      settings = defaultSettings.toObject();
    }

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error('Get cafe settings error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/cafe-settings
 * Update cafe settings
 */
export async function PUT(request) {
  try {
    await requireAdmin();
    await connectDB();

    const body = await request.json();

    const allowedFields = [
      'cafeName',
      'cafeEmail',
      'cafeMobile',
      'cafeAddress',
      'cafeCity',
      'cafeState',
      'cafePincode',
      'openingTime',
      'closingTime',
      'dineInEnabled',
      'takeawayEnabled',
      'maxTablesAvailable',
      'cafeDescription',
      'contactNumber',
      'contactEmail',
      'address',
      'openingHours',
      'socialMedia',
      'upiId',
      'paymentInstructions',
    ];

    const updateData = {};
    allowedFields.forEach((field) => {
      if (field in body) {
        updateData[field] = body[field];
      }
    });

    let settings = await CafeSettings.findOne({});

    if (!settings) {
      settings = new CafeSettings(updateData);
    } else {
      Object.assign(settings, updateData);
    }

    await settings.save();

    return NextResponse.json(
      {
        message: 'Settings updated successfully',
        settings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update cafe settings error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
