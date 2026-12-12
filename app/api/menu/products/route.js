import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import { NextResponse } from 'next/server';

/**
 * GET /api/menu/products
 * Get all available products with optional category filter and search
 * Query params: category, search
 */
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category');
    const searchQuery = searchParams.get('search');

    // Build filter
    const filter = {
      isAvailable: true,
      isOutOfStock: false,
    };

    // Add category filter if provided
    if (categoryId) {
      filter.category = categoryId;
    }

    // Add search filter if provided
    if (searchQuery && searchQuery.trim()) {
      filter.$text = { $search: searchQuery.trim() };
    }

    // Fetch products
    const products = await Product.find(filter)
      .populate('category', '_id name')
      .sort({ displayOrder: 1, createdAt: 1 })
      .select(
        '_id name description category basePrice imageUrl variants isAvailable'
      )
      .lean();

    // Transform products to include variant info
    const transformedProducts = products.map((product) => ({
      ...product,
      hasVariants: product.variants && product.variants.length > 0,
    }));

    return NextResponse.json(
      {
        products: transformedProducts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get menu products error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
