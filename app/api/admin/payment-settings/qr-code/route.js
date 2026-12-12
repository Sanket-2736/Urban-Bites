import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import PaymentSettings from '@/models/PaymentSettings';
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  validateFileUpload,
} from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * POST /api/admin/payment-settings/qr-code
 * Upload QR code to Cloudinary (admin only)
 */
export async function POST(request) {
  try {
    await requireAdmin();
    await connectDB();

    const formData = await request.formData();
    const file = formData.get('qrCode');

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Validate file
    const validation = validateFileUpload(buffer, file.type, 2000000);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Upload to Cloudinary
    const result = await uploadToCloudinary(
      buffer,
      file.name,
      'urban-bites/qr-code',
      false
    );

    // Get existing settings and delete old QR if exists
    let settings = await PaymentSettings.findOne();

    if (!settings) {
      settings = new PaymentSettings({
        upiId: '',
        paymentDisplayName: '',
        qrCodeCloudinaryId: result.public_id,
      });
    } else {
      // Delete old QR code if it exists
      if (settings.qrCodeCloudinaryId) {
        try {
          await deleteFromCloudinary(settings.qrCodeCloudinaryId);
        } catch (err) {
          console.error('Failed to delete old QR code:', err);
        }
      }

      settings.qrCodeCloudinaryId = result.public_id;
    }

    await settings.save();

    return NextResponse.json(
      {
        message: 'QR code uploaded successfully',
        publicId: result.public_id,
        url: result.secure_url,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload QR code error:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to upload QR code' },
      { status: 500 }
    );
  }
}
