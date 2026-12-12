import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { uploadToCloudinary, validateFileUpload, deleteFromCloudinary } from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin/products/[id]
 * Get a specific product by ID (admin view)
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

    const product = await Product.findById(id).populate('category', 'name');

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    console.error('Get product error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/products/[id]
 * Update a product (admin only)
 * Supports multipart form data for image upload
 */
export async function PUT(request, { params }) {
  let newPublicId = null;

  try {
    // Verify admin role
    await requireAdmin();
    await connectDB();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const contentType = request.headers.get('content-type') || '';

    let productData = {};
    let file = null;

    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data with optional file upload
      const formData = await request.formData();

      if (formData.get('name')) productData.name = formData.get('name');
      if (formData.get('description')) productData.description = formData.get('description');
      if (formData.get('category')) productData.category = formData.get('category');
      if (formData.get('basePrice')) productData.basePrice = Number(formData.get('basePrice'));
      
      if (formData.get('isAvailable') !== null) {
        productData.isAvailable = formData.get('isAvailable') === 'true';
      }
      if (formData.get('isOutOfStock') !== null) {
        productData.isOutOfStock = formData.get('isOutOfStock') === 'true';
      }
      if (formData.get('displayOrder')) {
        productData.displayOrder = Number(formData.get('displayOrder'));
      }

      // Parse variants if provided
      const variantsJson = formData.get('variants');
      if (variantsJson) {
        try {
          productData.variants = JSON.parse(variantsJson);
        } catch (e) {
          // Keep existing variants if parse fails
        }
      }

      file = formData.get('file');
    } else {
      // Handle JSON request
      productData = await request.json();
    }

    // Check if product exists
    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const { name, description, category, basePrice, imageUrl: providedImageUrl, variants, isAvailable, isOutOfStock, displayOrder } = productData;

    // If category is being changed, verify it exists
    if (category && category !== product.category.toString()) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 404 }
        );
      }
      product.category = category;
    }

    // Update fields
    if (name) product.name = name.trim();
    if (description !== undefined) product.description = description?.trim() || null;
    if (basePrice !== undefined) {
      if (basePrice < 0) {
        return NextResponse.json(
          { error: 'Base price must be a positive number' },
          { status: 400 }
        );
      }
      product.basePrice = basePrice;
    }

    // Handle image upload if file provided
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
        // Upload new image
        const result = await uploadToCloudinary(
          Buffer.from(buffer),
          file.name,
          'urban-bites/products',
          false
        );

        newPublicId = result.public_id;

        // Delete old image if exists
        if (product.cloudinaryPublicId) {
          try {
            await deleteFromCloudinary(product.cloudinaryPublicId);
          } catch (error) {
            console.error('Delete old image error:', error);
          }
        }

        product.imageUrl = result.secure_url;
        product.cloudinaryPublicId = result.public_id;
      } catch (error) {
        console.error('Image upload error:', error);
        return NextResponse.json(
          { error: 'Failed to upload image' },
          { status: 500 }
        );
      }
    } else if (providedImageUrl) {
      // If imageUrl provided in JSON (from preview), use it
      product.imageUrl = providedImageUrl;
    }

    // Update variants if provided
    if (variants !== undefined) {
      if (Array.isArray(variants) && variants.length > 0) {
        product.variants = variants.map((variant, index) => {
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
      } else {
        product.variants = [];
      }
    }

    if (isAvailable !== undefined) product.isAvailable = isAvailable;
    if (isOutOfStock !== undefined) product.isOutOfStock = isOutOfStock;
    if (displayOrder !== undefined) product.displayOrder = displayOrder;

    await product.save();
    await product.populate('category', 'name');

    return NextResponse.json(
      {
        message: 'Product updated successfully',
        product,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update product error:', error);

    // Clean up newly uploaded image if update failed
    if (newPublicId) {
      try {
        await deleteFromCloudinary(newPublicId);
      } catch (cleanupError) {
        console.error('Failed to cleanup uploaded image:', cleanupError);
      }
    }

    return NextResponse.json(
      { error: error.message || 'Failed to update product' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/products/[id]
 * Delete a product (admin only)
 */
export async function DELETE(request, { params }) {
  try {
    // Verify admin role
    await requireAdmin();
    await connectDB();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Delete Cloudinary image if exists
    if (product.cloudinaryPublicId) {
      try {
        await deleteFromCloudinary(product.cloudinaryPublicId);
      } catch (error) {
        console.error('Delete image error:', error);
        // Don't fail the delete if image cleanup fails
      }
    }

    // Delete product
    await Product.deleteOne({ _id: id });

    return NextResponse.json(
      { message: 'Product deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
