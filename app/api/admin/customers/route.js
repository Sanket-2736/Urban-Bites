import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import User from '@/models/User';
import Order from '@/models/Order';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/customers
 * Get all customers with pagination and search
 * Query params: page, limit, search, role
 */
export async function GET(request) {
  try {
    await requireAdmin();
    await connectDB();

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page')) || 1;
    const limit = parseInt(url.searchParams.get('limit')) || 10;
    const search = url.searchParams.get('search');

    const skip = (page - 1) * limit;
    const filter = { role: 'CUSTOMER' };

    // Search by name, email, or mobile
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobileNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);

    const customers = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get order count for each customer
    const customerIds = customers.map((c) => c._id);
    const orderCounts = await Order.aggregate([
      {
        $match: { customer: { $in: customerIds } },
      },
      {
        $group: {
          _id: '$customer',
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$finalAmount' },
        },
      },
    ]);

    // Map order stats to customers
    const orderStatsMap = {};
    orderCounts.forEach((stat) => {
      orderStatsMap[stat._id] = {
        totalOrders: stat.totalOrders,
        totalSpent: stat.totalSpent,
      };
    });

    const customersWithStats = customers.map((customer) => ({
      ...customer,
      orderStats: orderStatsMap[customer._id] || { totalOrders: 0, totalSpent: 0 },
    }));

    return NextResponse.json(
      {
        customers: customersWithStats,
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
    console.error('Get customers error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    );
  }
}
