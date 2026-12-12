import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import { NextResponse } from 'next/server';

/**
 * GET /api/menu/products/[id]
 * Get a specific product details by ID (public, no auth required)
 */
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const product = await Product.findById(id)
      .populate('category', '_id name')
      .select(
        '_id name description category basePrice imageUrl variants isAvailable'
      )
      .lean();

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Transform product to include variant info
    const transformedProduct = {
      ...product,
      hasVariants: product.variants && product.variants.length > 0,
      variants: product.variants && product.variants.length > 0
        ? product.variants
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((v) => ({
              id: v._id.toString(),
              name: v.name,
              price: v.price,
              isAvailable: v.isAvailable,
              displayOrder: v.displayOrder,
            }))
        : [],
    };

    return NextResponse.json(
      { product: transformedProduct },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get product error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}
