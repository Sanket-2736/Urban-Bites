import { connectDB } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/jwt';
import Order from '@/models/Order';
import { NextResponse } from 'next/server';

/**
 * GET /api/orders/[orderId]
 * Get specific order details
 */
export async function GET(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderId } = await params;

    await connectDB();

    const order = await Order.findById(orderId).populate(
      'items.product',
      'name basePrice imageUrl'
    );

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Verify customer ownership
    if (order.customer.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}
