import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import PaymentSettings from '@/models/PaymentSettings';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/payment-settings
 * Get payment settings (admin only)
 */
export async function GET(request) {
  try {
    await requireAdmin();
    await connectDB();

    let settings = await PaymentSettings.findOne();

    if (!settings) {
      // Return default settings if none exist
      settings = {
        upiId: '',
        paymentDisplayName: '',
        qrCodeCloudinaryId: null,
        paymentInstructions: 'Please scan the QR code and make payment using your UPI app.',
      };
    }

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error('Get payment settings error:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch payment settings' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/payment-settings
 * Update payment settings (admin only)
 */
export async function PUT(request) {
  try {
    await requireAdmin();
    await connectDB();

    const { upiId, paymentDisplayName, paymentInstructions } = await request.json();

    // Validation
    if (!upiId || !upiId.trim()) {
      return NextResponse.json(
        { error: 'UPI ID is required' },
        { status: 400 }
      );
    }

    if (!paymentDisplayName || !paymentDisplayName.trim()) {
      return NextResponse.json(
        { error: 'Payment display name is required' },
        { status: 400 }
      );
    }

    let settings = await PaymentSettings.findOne();

    if (!settings) {
      settings = new PaymentSettings({
        upiId: upiId.trim(),
        paymentDisplayName: paymentDisplayName.trim(),
        paymentInstructions: paymentInstructions?.trim() || settings?.paymentInstructions,
      });
    } else {
      settings.upiId = upiId.trim();
      settings.paymentDisplayName = paymentDisplayName.trim();
      if (paymentInstructions) {
        settings.paymentInstructions = paymentInstructions.trim();
      }
    }

    await settings.save();

    return NextResponse.json(
      {
        message: 'Payment settings updated',
        settings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update payment settings error:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to update payment settings' },
      { status: 500 }
    );
  }
}
