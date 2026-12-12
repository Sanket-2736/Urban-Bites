
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload file to Cloudinary
 */
export async function uploadToCloudinary(
  fileBuffer,
  fileName,
  folder = 'urban-bites',
  isPrivate = false
) {
  if (!fileBuffer || !Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    throw new Error('Invalid or empty file buffer.');
  }

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: 'image',
      type: isPrivate ? 'authenticated' : 'upload',
      secure: true,
      timeout: 60000,
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload failed:', {
            message: error.message,
            http_code: error.http_code,
          });

          reject(error);
          return;
        }

        resolve(result);
      }
    );

    uploadStream.on('error', reject);
    uploadStream.end(fileBuffer);
  });
}

/**
 * Delete asset from Cloudinary
 */
export async function deleteFromCloudinary(publicId, isPrivate = false) {
  try {
    return await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      type: isPrivate ? 'authenticated' : 'upload',
    });
  } catch (error) {
    throw new Error(`Cloudinary deletion error: ${error.message}`);
  }
}

/**
 * Generate signed URL for authenticated assets
 */
export function generateSignedUrl(publicId) {
  try {
    return cloudinary.url(publicId, {
      resource_type: 'image',
      type: 'authenticated',
      sign_url: true,
      secure: true,
    });
  } catch (error) {
    throw new Error(`Failed to generate signed URL: ${error.message}`);
  }
}

/**
 * Get public URL for asset
 */
export function getPublicUrl(publicId) {
  return cloudinary.url(publicId, {
    resource_type: 'image',
    type: 'upload',
    secure: true,
    quality: 'auto',
    fetch_format: 'auto',
  });
}

/**
 * Validate file before upload
 */
export function validateFileUpload(
  fileBuffer,
  mimeType,
  maxSizeBytes = 5000000
) {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    return {
      valid: false,
      error: 'File is empty or invalid.',
    };
  }

  if (!allowedMimeTypes.includes(mimeType)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPG, PNG, and WebP are allowed.',
    };
  }

  if (fileBuffer.length > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeBytes / 1000000}MB limit.`,
    };
  }

  return { valid: true };
}
