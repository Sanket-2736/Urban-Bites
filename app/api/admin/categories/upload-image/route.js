import { requireAdmin } from '@/middleware/auth';
import { uploadToCloudinary, validateFileUpload } from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * POST /api/admin/categories/upload-image
 * Upload a category image to Cloudinary (admin only)
 * Returns the image URL for preview
 */
export async function POST(request) {
  try {
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get('file');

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
      5000000 // 5MB for category images
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Upload to Cloudinary
    const result = await uploadToCloudinary(
      Buffer.from(buffer),
      file.name,
      'urban-bites/categories',
      false
    );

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
