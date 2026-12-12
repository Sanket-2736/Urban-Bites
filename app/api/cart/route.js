import { connectDB } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/jwt';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import { NextResponse } from 'next/server';

/**
 * GET /api/cart
 * Get authenticated customer's cart
 */
export async function GET(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let cart = await Cart.findOne({ customer: user.userId })
      .populate('items.product', 'name basePrice imageUrl isAvailable isOutOfStock variants');

    if (!cart) {
      cart = {
        customer: user.userId,
        items: [],
      };
    }

    return NextResponse.json({ cart }, { status: 200 });
  } catch (error) {
    console.error('Get cart error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/cart
 * Add item to cart or update quantity
 */
export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { productId, quantity, selectedVariant } = await request.json();

    // Validate inputs
    if (!productId || !quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Invalid product or quantity' },
        { status: 400 }
      );
    }

    // Fetch product to verify it exists and check availability
    const product = await Product.findById(productId);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    if (!product.isAvailable || product.isOutOfStock) {
      return NextResponse.json(
        { error: 'Product is not available' },
        { status: 400 }
      );
    }

    // Determine price based on variant
    let price = product.basePrice;
    let variantData = null;

    if (selectedVariant) {
      const variant = product.variants.find(
        (v) => v._id.toString() === selectedVariant.variantId
      );

      if (!variant) {
        return NextResponse.json(
          { error: 'Selected variant not found' },
          { status: 404 }
        );
      }

      if (!variant.isAvailable) {
        return NextResponse.json(
          { error: 'Selected variant is not available' },
          { status: 400 }
        );
      }

      price = variant.price;
      variantData = {
        variantId: variant._id,
        name: variant.name,
        price: variant.price,
      };
    }

    // Get or create cart
    let cart = await Cart.findOne({ customer: user.userId });

    if (!cart) {
      cart = new Cart({
        customer: user.userId,
        items: [],
      });
    }

    // Check if item with same product and variant already exists
    const existingItemIndex = cart.items.findIndex((item) => {
      const isSameProduct = item.product.toString() === productId;
      const isSameVariant =
        (!selectedVariant && !item.selectedVariant) ||
        (selectedVariant &&
          item.selectedVariant &&
          item.selectedVariant.variantId.toString() === selectedVariant.variantId);

      return isSameProduct && isSameVariant;
    });

    if (existingItemIndex !== -1) {
      // Update quantity of existing item
      cart.items[existingItemIndex].quantity += quantity;
      // Update price in case product price changed
      cart.items[existingItemIndex].priceAtAddedTime = price;
      if (variantData) {
        cart.items[existingItemIndex].selectedVariant = variantData;
      }
    } else {
      // Add new item to cart
      cart.items.push({
        product: productId,
        quantity,
        selectedVariant: variantData,
        priceAtAddedTime: price,
      });
    }

    await cart.save();
    await cart.populate('items.product', 'name basePrice imageUrl isAvailable isOutOfStock variants');

    return NextResponse.json(
      {
        message: 'Item added to cart',
        cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Add to cart error:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}
