import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import User from '@/models/User';
import Order from '@/models/Order';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/customers/[customerId]
 * Get customer details with order history
 */
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    await connectDB();

    const { customerId } = await params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return NextResponse.json(
        { error: 'Invalid customer ID format' },
        { status: 400 }
      );
    }

    const customer = await User.findById(customerId).select('-password').lean();

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    // Allow viewing any customer (CUSTOMER role check removed - admin can view any user)
    // if (customer.role !== 'CUSTOMER') {
    //   return NextResponse.json(
    //     { error: 'User is not a customer' },
    //     { status: 400 }
    //   );
    // }

    // Get customer order history
    const orders = await Order.find({ customer: customerId })
      .select('orderId finalAmount paymentStatus orderStatus createdAt')
      .sort({ createdAt: -1 })
      .lean();

    // Calculate customer stats
    const stats = await Order.aggregate([
      { $match: { customer: new mongoose.Types.ObjectId(customerId) } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$finalAmount' },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'COMPLETED'] }, 1, 0] },
          },
        },
      },
    ]);

    return NextResponse.json(
      {
        customer: {
          ...customer,
          stats: stats[0] || { totalOrders: 0, totalSpent: 0, completedOrders: 0 },
          orderHistory: orders,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get customer error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch customer' },
      { status: 500 }
    );
  }
}
