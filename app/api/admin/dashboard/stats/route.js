import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Order from '@/models/Order';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/dashboard/stats
 * Get dashboard statistics
 */
export async function GET(request) {
  try {
    await requireAdmin();
    await connectDB();

    const url = new URL(request.url);
    const dateFrom = url.searchParams.get('dateFrom');
    const dateTo = url.searchParams.get('dateTo');

    const filter = {};

    // Date range filter
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        filter.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.createdAt.$lte = new Date(dateTo);
      }
    }

    // Get today's orders (if no date range specified)
    const todayFilter = { ...filter };
    if (!dateFrom && !dateTo) {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);
      todayFilter.createdAt = {
        $gte: startOfToday,
        $lte: endOfToday,
      };
    }

    // Aggregation pipeline for comprehensive stats
    const stats = await Order.aggregate([
      {
        $facet: {
          totalOrders: [
            { $match: filter },
            { $count: 'count' },
          ],
          todayOrders: [
            { $match: todayFilter },
            { $count: 'count' },
          ],
          byPaymentStatus: [
            { $match: filter },
            {
              $group: {
                _id: '$paymentStatus',
                count: { $sum: 1 },
              },
            },
          ],
          byOrderStatus: [
            { $match: filter },
            {
              $group: {
                _id: '$orderStatus',
                count: { $sum: 1 },
              },
            },
          ],
          revenue: [
            { $match: { ...filter, orderStatus: 'COMPLETED' } },
            {
              $group: {
                _id: null,
                total: { $sum: '$finalAmount' },
                count: { $sum: 1 },
              },
            },
          ],
          pendingPaymentVerification: [
            { $match: { ...filter, paymentStatus: 'SUBMITTED' } },
            { $count: 'count' },
          ],
          bestSellingItems: [
            { $match: filter },
            { $unwind: '$items' },
            {
              $group: {
                _id: '$items.productName',
                quantity: { $sum: '$items.quantity' },
                revenue: { $sum: '$items.itemTotal' },
              },
            },
            { $sort: { quantity: -1 } },
            { $limit: 5 },
          ],
          pendingOrders: [
            { $match: { ...filter, orderStatus: 'PAYMENT_PENDING' } },
            { $count: 'count' },
          ],
          confirmedOrders: [
            { $match: { ...filter, orderStatus: 'CONFIRMED' } },
            { $count: 'count' },
          ],
          preparingOrders: [
            { $match: { ...filter, orderStatus: 'PREPARING' } },
            { $count: 'count' },
          ],
          readyOrders: [
            { $match: { ...filter, orderStatus: 'READY' } },
            { $count: 'count' },
          ],
          completedOrders: [
            { $match: { ...filter, orderStatus: 'COMPLETED' } },
            { $count: 'count' },
          ],
          rejectedOrders: [
            { $match: { ...filter, orderStatus: 'REJECTED' } },
            { $count: 'count' },
          ],
          cancelledOrders: [
            { $match: { ...filter, orderStatus: 'CANCELLED' } },
            { $count: 'count' },
          ],
        },
      },
    ]);

    // Format response
    const data = stats[0];

    const formatted = {
      totals: {
        allOrders: data.totalOrders[0]?.count || 0,
        todayOrders: data.todayOrders[0]?.count || 0,
        pendingPaymentVerification: data.pendingPaymentVerification[0]?.count || 0,
        completedOrders: data.completedOrders[0]?.count || 0,
        revenue: data.revenue[0]?.total || 0,
      },
      byPaymentStatus: formatStatusData(data.byPaymentStatus),
      byOrderStatus: formatStatusData(data.byOrderStatus),
      orderStatusBreakdown: {
        pending: data.pendingOrders[0]?.count || 0,
        confirmed: data.confirmedOrders[0]?.count || 0,
        preparing: data.preparingOrders[0]?.count || 0,
        ready: data.readyOrders[0]?.count || 0,
        completed: data.completedOrders[0]?.count || 0,
        rejected: data.rejectedOrders[0]?.count || 0,
        cancelled: data.cancelledOrders[0]?.count || 0,
      },
      bestSellingItems: data.bestSellingItems || [],
    };

    return NextResponse.json({ stats: formatted }, { status: 200 });
  } catch (error) {
    console.error('Get stats error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}

/**
 * Helper function to format status data
 */
function formatStatusData(data) {
  const formatted = {};
  data.forEach((item) => {
    formatted[item._id] = item.count;
  });
  return formatted;
}
