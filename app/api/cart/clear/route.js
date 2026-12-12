import { connectDB } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/jwt';
import Cart from '@/models/Cart';
import { NextResponse } from 'next/server';

/**
 * POST /api/cart/clear
 * Clear all items from customer's cart
 */
export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const cart = await Cart.findOne({ customer: user.userId });

    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    cart.items = [];
    await cart.save();

    return NextResponse.json(
      {
        message: 'Cart cleared',
        cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Clear cart error:', error);
    return NextResponse.json(
      { error: 'Failed to clear cart' },
      { status: 500 }
    );
  }
}
