import { requireAdmin } from '@/middleware/auth';
import { uploadToCloudinary, validateFileUpload } from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * POST /api/admin/products/upload-image
 * Upload a product image to Cloudinary (admin only)
 * Returns the image URL for preview
 */
export async function POST(request) {
  try {
    console.log('Product image upload request received');
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get('file');

    console.log('File received:', file?.name, file?.size, file?.type);

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const validation = validateFileUpload(
      Buffer.from(buffer),
      file.type,
      5000000 // 5MB for product images
    );

    console.log('File validation:', validation);

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Upload to Cloudinary
    console.log('Uploading to Cloudinary...');
    const result = await uploadToCloudinary(
      Buffer.from(buffer),
      file.name,
      'urban-bites/products',
      false
    );

    console.log('Cloudinary upload result:', result.secure_url);

    return NextResponse.json(
      {
        imageUrl: result.secure_url,
        publicId: result.public_id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload image error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}
