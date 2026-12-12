import { connectDB } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/jwt';
import Cart from '@/models/Cart';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

/**
 * Generate unique order ID
 */
function generateOrderId() {
  return `ORD-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

/**
 * GET /api/orders
 * Get all orders for authenticated customer
 */
export async function GET(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const orders = await Order.find({ customer: user.userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/orders
 * Create a new order from cart
 */
export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const {
      orderType,
      tableNumber,
      specialInstructions,
      idempotencyKey,
    } = await request.json();

    // Validate order type
    if (!['DINE_IN', 'TAKEAWAY'].includes(orderType)) {
      return NextResponse.json(
        { error: 'Invalid order type' },
        { status: 400 }
      );
    }

    // Validate table number for dine-in
    if (orderType === 'DINE_IN' && (!tableNumber || tableNumber < 1)) {
      return NextResponse.json(
        { error: 'Table number is required for dine-in' },
        { status: 400 }
      );
    }

    // Idempotency check - prevent duplicate orders
    if (idempotencyKey) {
      const existingOrder = await Order.findOne({ idempotencyKey });
      if (existingOrder) {
        return NextResponse.json(
          {
            message: 'Order already created',
            order: existingOrder,
          },
          { status: 200 }
        );
      }
    }

    // Fetch customer details
    const customerUser = await User.findById(user.userId);
    if (!customerUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch cart
    const cart = await Cart.findOne({ customer: user.userId }).populate(
      'items.product'
    );

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Process cart items and calculate total
    const orderItems = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      // Verify product still exists and is available
      const product = await Product.findById(cartItem.product._id);

      if (!product || !product.isAvailable || product.isOutOfStock) {
        return NextResponse.json(
          { error: `Product "${cartItem.product.name}" is no longer available` },
          { status: 400 }
        );
      }

      // Verify variant if selected
      let finalPrice = product.basePrice;
      let variantData = null;

      if (cartItem.selectedVariant && cartItem.selectedVariant.variantId) {
        const variant = product.variants.find(
          (v) => v._id.toString() === cartItem.selectedVariant.variantId.toString()
        );

        if (!variant) {
          return NextResponse.json(
            { error: `Variant for "${product.name}" no longer exists` },
            { status: 400 }
          );
        }

        if (!variant.isAvailable) {
          return NextResponse.json(
            { error: `Variant "${variant.name}" for "${product.name}" is not available` },
            { status: 400 }
          );
        }

        finalPrice = variant.price;
        variantData = {
          name: variant.name,
          price: variant.price,
        };
      }

      const itemTotal = finalPrice * cartItem.quantity;

      orderItems.push({
        product: product._id,
        productName: product.name,
        quantity: cartItem.quantity,
        selectedVariant: variantData,
        pricePerItem: finalPrice,
        itemTotal,
      });

      subtotal += itemTotal;
    }

    if (orderItems.length === 0) {
      return NextResponse.json(
        { error: 'No valid items in cart' },
        { status: 400 }
      );
    }

    // Create order with server-calculated total
    const orderId = generateOrderId();

    const order = new Order({
      orderId,
      customer: user.userId,
      items: orderItems,
      orderType,
      tableNumber: orderType === 'DINE_IN' ? tableNumber : null,
      customerName: customerUser.fullName,
      customerMobile: customerUser.mobileNumber,
      customerEmail: customerUser.email,
      specialInstructions: specialInstructions || '',
      subtotal,
      finalAmount: subtotal, // Can be extended for taxes, discounts later
      paymentStatus: 'PENDING',
      orderStatus: 'PAYMENT_PENDING',
      idempotencyKey: idempotencyKey || null,
    });

    await order.save();

    // Clear cart after successful order creation
    await Cart.updateOne(
      { customer: user.userId },
      { $set: { items: [] } }
    );

    return NextResponse.json(
      {
        message: 'Order created successfully',
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
