import { connectDB } from '@/lib/db';
import PaymentSettings from '@/models/PaymentSettings';
import { NextResponse } from 'next/server';

/**
 * GET /api/payment/settings
 * Get payment settings for customer checkout (public)
 * QR code is served statically from /qr.png
 */
export async function GET(request) {
  try {
    await connectDB();

    let settings = await PaymentSettings.findOne();

    if (!settings || !settings.upiId || !settings.paymentDisplayName) {
      return NextResponse.json(
        { error: 'Payment settings not configured' },
        { status: 404 }
      );
    }

    // Prepare response with static QR code path or Cloudinary URL
    const response = {
      upiId: settings.upiId,
      paymentDisplayName: settings.paymentDisplayName,
      paymentInstructions: settings.paymentInstructions,
      qrCodeUrl: settings.qrCodeCloudinaryId 
        ? `https://res.cloudinary.com/dqo27ioqp/image/upload/${settings.qrCodeCloudinaryId}`
        : '/qr.png', // Fallback to static QR code
    };

    return NextResponse.json({ settings: response }, { status: 200 });
  } catch (error) {
    console.error('Get payment settings error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payment settings' },
      { status: 500 }
    );
  }
}
