import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Order from '@/models/Order';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/payment-verification
 * Get orders pending payment verification
 * Query params: page, limit, status (SUBMITTED, VERIFIED, REJECTED)
 */
export async function GET(request) {
  try {
    await requireAdmin();
    await connectDB();

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page')) || 1;
    const limit = parseInt(url.searchParams.get('limit')) || 10;
    const status = url.searchParams.get('status');

    const skip = (page - 1) * limit;
    const filter = {};

    // Filter by payment status
    if (status) {
      filter.paymentStatus = status;
    } else {
      // Default: show SUBMITTED and REJECTED
      filter.paymentStatus = { $in: ['SUBMITTED', 'REJECTED'] };
    }

    // Only show orders with payment screenshots
    filter['paymentScreenshot.cloudinaryPublicId'] = { $exists: true, $ne: null };

    const total = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate('customer', 'fullName email mobileNumber')
      .populate('paymentVerification.verifiedBy', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(
      {
        orders,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get payment verification orders error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/payment-verification
 * Verify or reject payment
 * Body: { orderId, verificationStatus, remarks }
 */
export async function POST(request) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const { orderId, verificationStatus, remarks } = await request.json();

    if (!['VERIFIED', 'REJECTED'].includes(verificationStatus)) {
      return NextResponse.json(
        { error: 'Invalid verification status' },
        { status: 400 }
      );
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.paymentStatus !== 'SUBMITTED') {
      return NextResponse.json(
        {
          error: 'Order payment is not in SUBMITTED status',
        },
        { status: 400 }
      );
    }

    // Update payment verification
    order.paymentStatus = verificationStatus;
    order.paymentVerification = {
      verifiedBy: admin.userId,
      verificationStatus,
      remarks,
      verificationTimestamp: new Date(),
    };

    // If verified, update order status
    if (verificationStatus === 'VERIFIED') {
      order.orderStatus = 'PAYMENT_VERIFIED';
    } else if (verificationStatus === 'REJECTED') {
      order.orderStatus = 'REJECTED';
    }

    // Add to status history
    order.statusHistory.push({
      previousStatus: 'PAYMENT_SUBMITTED',
      newStatus: order.orderStatus,
      changedBy: admin.userId,
      remarks: `Payment ${verificationStatus}: ${remarks || 'No remarks'}`,
      timestamp: new Date(),
    });

    await order.save();

    return NextResponse.json(
      {
        message: `Payment ${verificationStatus} successfully`,
        order,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Payment verification error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
