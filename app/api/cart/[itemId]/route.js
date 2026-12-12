import { connectDB } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/jwt';
import Cart from '@/models/Cart';
import { NextResponse } from 'next/server';

/**
 * PUT /api/cart/[itemId]
 * Update cart item quantity
 */
export async function PUT(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { itemId } = await params;
    const { quantity } = await request.json();

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Invalid quantity' },
        { status: 400 }
      );
    }

    await connectDB();

    const cart = await Cart.findOne({ customer: user.userId });

    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    const item = cart.items.find((i) => i._id.toString() === itemId);

    if (!item) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    item.quantity = quantity;
    await cart.save();
    await cart.populate('items.product', 'name basePrice imageUrl isAvailable isOutOfStock variants');

    return NextResponse.json(
      {
        message: 'Cart item updated',
        cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update cart item error:', error);
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cart/[itemId]
 * Remove item from cart
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { itemId } = await params;

    await connectDB();

    const cart = await Cart.findOne({ customer: user.userId });

    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex((i) => i._id.toString() === itemId);

    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();
    await cart.populate('items.product', 'name basePrice imageUrl isAvailable isOutOfStock variants');

    return NextResponse.json(
      {
        message: 'Item removed from cart',
        cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Remove cart item error:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    );
  }
}
