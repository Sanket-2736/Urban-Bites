import { connectDB } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/jwt';
import Order from '@/models/Order';
import {
  uploadToCloudinary,
  validateFileUpload,
  deleteFromCloudinary,
} from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * POST /api/payment/upload-screenshot
 * Upload payment screenshot for an order (authenticated customer only)
 */
export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const formData = await request.formData();
    const orderId = formData.get('orderId');
    const file = formData.get('screenshot');

    if (!orderId || !file) {
      return NextResponse.json(
        { error: 'Order ID and screenshot are required' },
        { status: 400 }
      );
    }

    // Fetch order and verify customer ownership
    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.customer.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Verify order is in correct state for payment
    if (order.paymentStatus !== 'PENDING') {
      return NextResponse.json(
        { error: 'Payment screenshot already submitted for this order' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Validate file
    const validation = validateFileUpload(buffer, file.type, 5000000);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Delete previous screenshot if exists
    if (order.paymentScreenshot?.cloudinaryPublicId) {
      try {
        await deleteFromCloudinary(order.paymentScreenshot.cloudinaryPublicId);
      } catch (err) {
        console.error('Failed to delete previous screenshot:', err);
      }
    }

    // Upload to Cloudinary (private/authenticated)
    const result = await uploadToCloudinary(
      buffer,
      file.name,
      'urban-bites/payment-screenshots',
      true
    );

    // Update order with screenshot details
    order.paymentScreenshot = {
      cloudinaryPublicId: result.public_id,
      uploadedAt: new Date(),
      uploadedBy: user.userId,
    };
    order.paymentStatus = 'SUBMITTED';
    order.orderStatus = 'PAYMENT_SUBMITTED';

    await order.save();

    return NextResponse.json(
      {
        message: 'Payment screenshot uploaded successfully',
        order: {
          _id: order._id,
          orderId: order.orderId,
          paymentStatus: order.paymentStatus,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload screenshot error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload screenshot' },
      { status: 500 }
    );
  }
}
