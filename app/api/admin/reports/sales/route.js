import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Order from '@/models/Order';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/reports/sales
 * Get sales reports with daily, weekly, monthly breakdowns
 * Query params: type (daily, weekly, monthly), dateFrom, dateTo
 */
export async function GET(request) {
  try {
    await requireAdmin();
    await connectDB();

    const url = new URL(request.url);
    const type = url.searchParams.get('type') || 'daily'; // daily, weekly, monthly
    const dateFrom = url.searchParams.get('dateFrom');
    const dateTo = url.searchParams.get('dateTo');

    const filter = { orderStatus: 'COMPLETED' };

    // Date range filter
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        filter.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.createdAt.$lte = new Date(dateTo);
      }
    } else {
      // Default: last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filter.createdAt = { $gte: thirtyDaysAgo };
    }

    let groupByFormat;
    switch (type) {
      case 'weekly':
        groupByFormat = {
          year: { $year: '$createdAt' },
          week: { $week: '$createdAt' },
        };
        break;
      case 'monthly':
        groupByFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        };
        break;
      case 'daily':
      default:
        groupByFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' },
        };
        break;
    }

    const salesData = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: groupByFormat,
          totalSales: { $sum: '$finalAmount' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$finalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Get best selling items
    const bestSellingItems = await Order.aggregate([
      { $match: filter },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productName',
          quantity: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.itemTotal' },
          avgPrice: { $avg: '$items.pricePerItem' },
        },
      },
      { $sort: { quantity: -1 } },
      { $limit: 10 },
    ]);

    // Get total summaries
    const totals = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$finalAmount' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$finalAmount' },
          maxOrderValue: { $max: '$finalAmount' },
          minOrderValue: { $min: '$finalAmount' },
        },
      },
    ]);

    return NextResponse.json(
      {
        type,
        salesData,
        bestSellingItems,
        totals: totals[0] || {
          totalRevenue: 0,
          totalOrders: 0,
          avgOrderValue: 0,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get sales report error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch sales report' },
      { status: 500 }
    );
  }
}
