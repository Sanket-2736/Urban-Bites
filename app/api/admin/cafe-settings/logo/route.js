import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/middleware/auth';
import CafeSettings from '@/models/CafeSettings';
import { uploadToCloudinary, validateFileUpload, deleteFromCloudinary } from '@/lib/cloudinary';
import { NextResponse } from 'next/server';

/**
 * POST /api/admin/cafe-settings/logo
 * Upload cafe logo
 */
export async function POST(request) {
  try {
    await requireAdmin();
    await connectDB();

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
      2000000 // 2MB for logo
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Delete old logo if exists
    let settings = await CafeSettings.findOne({});

    if (settings?.cafeLogoUrl) {
      try {
        const publicId = settings.cafeLogoUrl.split('/').slice(-2).join('/').split('.')[0];
        await deleteFromCloudinary(publicId);
      } catch (error) {
        console.error('Delete old logo error:', error);
      }
    }

    // Upload new logo
    const result = await uploadToCloudinary(
      Buffer.from(buffer),
      file.name,
      'urban-bites/logos',
      false
    );

    if (!settings) {
      settings = new CafeSettings();
    }

    settings.cafeLogoUrl = result.secure_url;
    await settings.save();

    return NextResponse.json(
      {
        message: 'Logo uploaded successfully',
        logoUrl: result.secure_url,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload logo error:', error.message);

    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(
      { error: 'Failed to upload logo' },
      { status: 500 }
    );
  }
}
