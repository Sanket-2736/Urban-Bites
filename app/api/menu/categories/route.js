import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import { NextResponse } from 'next/server';

/**
 * GET /api/menu/categories
 * Get all active categories (public, no auth required)
 */
export async function GET(request) {
  try {
    await connectDB();

    const categories = await Category.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select('_id name description imageUrl displayOrder')
      .lean();

    return NextResponse.json(
      {
        categories,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get menu categories error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
