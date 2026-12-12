import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { uploadToCloudinary, validateFileUpload, deleteFromCloudinary } from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/products
 * Get all products (admin view)
 */
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category');
    const searchQuery = searchParams.get('search');

    // Build filter
    const filter = {};

    if (categoryId) {
      filter.category = categoryId;
    }

    if (searchQuery && searchQuery.trim()) {
      filter.$text = { $search: searchQuery.trim() };
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json(
      {
        products,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/products
 * Create a new product (admin only)
 * Supports multipart form data for image upload
 */
export async function POST(request) {
  let uploadedPublicId = null;

  try {
    // Verify admin role
    await requireAdmin();
    await connectDB();

    const contentType = request.headers.get('content-type') || '';

    let productData = {};
    let file = null;

    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data with file upload
      const formData = await request.formData();
      
      productData = {
        name: formData.get('name'),
        description: formData.get('description'),
        category: formData.get('category'),
        basePrice: Number(formData.get('basePrice')),
        isAvailable: formData.get('isAvailable') === 'true',
        isOutOfStock: formData.get('isOutOfStock') === 'true',
        displayOrder: Number(formData.get('displayOrder')) || 0,
      };

      // Parse variants if provided
      const variantsJson = formData.get('variants');
      if (variantsJson) {
        try {
          productData.variants = JSON.parse(variantsJson);
        } catch (e) {
          productData.variants = [];
        }
      } else {
        productData.variants = [];
      }

      file = formData.get('file');
    } else {
      // Handle JSON request
      productData = await request.json();
    }

    const {
      name,
      description,
      category,
      basePrice,
      imageUrl: providedImageUrl,
      variants,
      isAvailable,
      isOutOfStock,
      displayOrder,
    } = productData;

    // Validation
    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Product name must be at least 2 characters' },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { error: 'Category is required' },
        { status: 400 }
      );
    }

    if (basePrice === undefined || basePrice < 0) {
      return NextResponse.json(
        { error: 'Base price must be a positive number' },
        { status: 400 }
      );
    }

    // Check if category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Validate variants if provided
    let validatedVariants = [];
    if (variants && Array.isArray(variants) && variants.length > 0) {
      validatedVariants = variants.map((variant, index) => {
        if (!variant.name || !variant.name.trim()) {
          throw new Error(`Variant ${index + 1}: Name is required`);
        }
        if (variant.price === undefined || variant.price < 0) {
          throw new Error(`Variant ${index + 1}: Price must be a positive number`);
        }
        return {
          name: variant.name.trim(),
          price: variant.price,
          isAvailable: variant.isAvailable !== undefined ? variant.isAvailable : true,
          displayOrder: variant.displayOrder || index,
        };
      });
    }

    // Handle image upload if file provided
    let imageUrl = providedImageUrl || null;
    let cloudinaryPublicId = null;

    console.log('Creating product with imageUrl:', imageUrl);
    console.log('File provided:', !!file);

    if (file) {
      const buffer = await file.arrayBuffer();
      const validation = validateFileUpload(
        Buffer.from(buffer),
        file.type,
        5000000 // 5MB for product images
      );

      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.error },
          { status: 400 }
        );
      }

      try {
        const result = await uploadToCloudinary(
          Buffer.from(buffer),
          file.name,
          'urban-bites/products',
          false
        );

        imageUrl = result.secure_url;
        uploadedPublicId = result.public_id;
        cloudinaryPublicId = result.public_id;
      } catch (error) {
        console.error('Image upload error:', error);
        return NextResponse.json(
          { error: 'Failed to upload image' },
          { status: 500 }
        );
      }
    }

    // Create product
    const product = new Product({
      name: name.trim(),
      description: description?.trim() || null,
      category,
      basePrice,
      imageUrl,
      cloudinaryPublicId,
      variants: validatedVariants,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      isOutOfStock: isOutOfStock || false,
      displayOrder: displayOrder || 0,
    });

    await product.save();
    await product.populate('category', 'name');

    return NextResponse.json(
      {
        message: 'Product created successfully',
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create product error:', error);

    // Clean up uploaded image if product creation failed
    if (uploadedPublicId) {
      try {
        await deleteFromCloudinary(uploadedPublicId);
      } catch (cleanupError) {
        console.error('Failed to cleanup uploaded image:', cleanupError);
      }
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create product' },
      { status: 500 }
    );
  }
}
