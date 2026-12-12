import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Order from '@/models/Order';
import { generateSignedUrl } from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/payment-screenshots/[orderId]
 * Get signed URL for payment screenshot (admin only)
 */
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    await connectDB();

    const { orderId } = await params;

    const order = await Order.findById(orderId);

    if (!order) {
      console.log('Order not found:', orderId);
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (!order.paymentScreenshot?.cloudinaryPublicId) {
      console.log('No screenshot for order:', orderId);
      return NextResponse.json(
        { error: 'No payment screenshot for this order' },
        { status: 404 }
      );
    }

    console.log('Generating signed URL for public ID:', order.paymentScreenshot.cloudinaryPublicId);
    
    // Generate signed URL valid for 1 hour
    const signedUrl = generateSignedUrl(order.paymentScreenshot.cloudinaryPublicId);
    
    console.log('Generated signed URL:', signedUrl);

    return NextResponse.json(
      {
        signedUrl,
        uploadedAt: order.paymentScreenshot.uploadedAt,
        cloudinaryPublicId: order.paymentScreenshot.cloudinaryPublicId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get payment screenshot error:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch payment screenshot', details: error.message },
      { status: 500 }
    );
  }
}
