import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Category from '@/models/Category';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/categories
 * Get all categories (admin view)
 */
export async function GET(request) {
  try {
    await connectDB();

    const categories = await Category.find()
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json(
      {
        categories,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/categories
 * Create a new category (admin only)
 */
export async function POST(request) {
  try {
    // Verify admin role
    await requireAdmin();
    await connectDB();

    const { name, description, imageUrl, isActive, displayOrder } =
      await request.json();

    // Validation
    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Category name must be at least 2 characters' },
        { status: 400 }
      );
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: 'i' },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'Category already exists' },
        { status: 409 }
      );
    }

    // Create category
    const category = new Category({
      name: name.trim(),
      description: description?.trim() || null,
      imageUrl: imageUrl || null,
      isActive: isActive !== undefined ? isActive : true,
      displayOrder: displayOrder || 0,
    });

    await category.save();

    return NextResponse.json(
      {
        message: 'Category created successfully',
        category,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create category error:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}
