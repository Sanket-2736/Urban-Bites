'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera } from '@fortawesome/free-solid-svg-icons';

export default function ImageUploadField({ 
  label = 'Product Image',
  value = null,
  onChange,
  onError,
  disabled = false,
  maxSizeMB = 5,
  uploadEndpoint = '/api/admin/products/upload-image'
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(value);
  const [error, setError] = useState('');

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    // Validate file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const errorMsg = `File size exceeds ${maxSizeMB}MB limit`;
      setError(errorMsg);
      onError?.(errorMsg);
      return;
    }

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      const errorMsg = 'Only JPG, PNG, and WebP files are allowed';
      setError(errorMsg);
      onError?.(errorMsg);
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result);
    };
    reader.readAsDataURL(file);

    // Upload to server
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      console.log('Uploading image to:', uploadEndpoint);
      const response = await fetch(uploadEndpoint, {
        method: 'POST',
        body: formData,
      });

      console.log('Upload response status:', response.status);
      const data = await response.json();
      console.log('Upload response data:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      console.log('Image uploaded successfully, calling onChange with:', data.imageUrl);
      onChange?.(data.imageUrl);
      console.log('onChange called, imageUrl set to:', data.imageUrl);
      setError('');
    } catch (err) {
      const errorMsg = err.message || 'Failed to upload image';
      console.error('Upload error:', errorMsg);
      setError(errorMsg);
      onError?.(errorMsg);
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange?.(null);
    setError('');
  };

  return (
    <div className="image-upload-field">
      <style>{`
        .image-upload-field {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .image-upload-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 4px;
        }

        .image-upload-area {
          position: relative;
          border: 2px dashed #d1d5db;
          border-radius: 8px;
          padding: 32px 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #f9fafb;
        }

        .image-upload-area:hover:not(:disabled) {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .image-upload-area.uploading {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .image-upload-input {
          display: none;
        }

        .upload-icon {
          font-size: 2rem;
          margin-bottom: 8px;
        }

        .upload-text {
          color: #6b7280;
          font-size: 0.875rem;
          margin-bottom: 4px;
        }

        .upload-hint {
          color: #9ca3af;
          font-size: 0.75rem;
        }

        .image-preview {
          position: relative;
          display: inline-block;
        }

        .preview-image {
          max-width: 200px;
          max-height: 200px;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
          object-fit: cover;
        }

        .remove-button {
          position: absolute;
          top: 8px;
          right: 8px;
          background: #ef4444;
          color: white;
          border: none;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.3s ease;
        }

        .remove-button:hover {
          background: #dc2626;
        }

        .upload-error {
          padding: 12px;
          background: #fee2e2;
          border: 1px solid #fecaca;
          border-radius: 6px;
          color: #991b1b;
          font-size: 0.875rem;
        }

        .upload-status {
          text-align: center;
          font-size: 0.875rem;
          color: #3b82f6;
        }
      `}</style>

      <label className="image-upload-label">{label}</label>

      {preview ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
          <div className="image-preview">
            <img src={preview} alt="Preview" className="preview-image" />
            <button
              type="button"
              className="remove-button"
              onClick={handleRemove}
              disabled={uploading || disabled}
              title="Remove image"
            >
              ×
            </button>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById(`image-upload-input-${label}`).click()}
            disabled={uploading || disabled}
            style={{
              padding: '8px 16px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: uploading || disabled ? 'not-allowed' : 'pointer',
              opacity: uploading || disabled ? 0.5 : 1,
              fontSize: '0.875rem',
              fontWeight: 500,
            }}
          >
            {uploading ? 'Uploading...' : 'Change Image'}
          </button>
        </div>
      ) : (
        <div
          className={`image-upload-area ${uploading ? 'uploading' : ''}`}
          onClick={() => !uploading && !disabled && document.getElementById(`image-upload-input-${label}`).click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !uploading && !disabled) {
              document.getElementById(`image-upload-input-${label}`).click();
            }
          }}
        >
          <div className="upload-icon">
            <FontAwesomeIcon icon={faCamera} />
          </div>
          <div className="upload-text">
            {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
          </div>
          <div className="upload-hint">JPG, PNG or WebP (max {maxSizeMB}MB)</div>
        </div>
      )}

      <input
        id={`image-upload-input-${label}`}
        type="file"
        className="image-upload-input"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        disabled={uploading || disabled}
      />

      {error && <div className="upload-error">{error}</div>}
    </div>
  );
}
