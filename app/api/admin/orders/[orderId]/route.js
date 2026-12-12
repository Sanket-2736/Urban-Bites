import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Order from '@/models/Order';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/orders/[orderId]
 * Get specific order details
 */
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    await connectDB();

    const { orderId } = await params;

    const order = await Order.findById(orderId)
      .populate('customer', 'fullName email mobileNumber')
      .populate('statusHistory.changedBy', 'fullName email')
      .populate('paymentVerification.verifiedBy', 'fullName email');

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error('Get order error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/orders/[orderId]
 * Update order status
 * Body: { orderStatus, remarks }
 */
export async function PATCH(request, { params }) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const { orderId } = await params;
    const { orderStatus, remarks } = await request.json();

    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Validate status transitions
    const validTransitions = {
      PAYMENT_PENDING: ['CANCELLED'],
      PAYMENT_SUBMITTED: ['PAYMENT_VERIFIED', 'REJECTED'],
      PAYMENT_VERIFIED: ['CONFIRMED', 'REJECTED'],
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      REJECTED: [],
      CANCELLED: [],
    };

    if (!validTransitions[order.orderStatus]?.includes(orderStatus)) {
      return NextResponse.json(
        {
          error: `Cannot transition from ${order.orderStatus} to ${orderStatus}`,
        },
        { status: 400 }
      );
    }

    // Update order status and add to history
    const previousStatus = order.orderStatus;

    order.orderStatus = orderStatus;
    order.statusHistory.push({
      previousStatus,
      newStatus: orderStatus,
      changedBy: admin.userId,
      remarks,
      timestamp: new Date(),
    });

    await order.save();

    return NextResponse.json(
      {
        message: 'Order status updated successfully',
        order,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update order error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
