'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function PaymentSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    upiId: '',
    paymentDisplayName: '',
    paymentInstructions: '',
  });

  const [qrCodePreview, setQrCodePreview] = useState(null);
  const [selectedQrFile, setSelectedQrFile] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/payment-settings');

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch payment settings');
      }

      const data = await response.json();
      setSettings(data.settings);
      setFormData({
        upiId: data.settings.upiId || '',
        paymentDisplayName: data.settings.paymentDisplayName || '',
        paymentInstructions: data.settings.paymentInstructions || '',
      });

      // Set QR code preview if exists
      if (data.settings.qrCodeCloudinaryId) {
        setQrCodePreview(data.settings.qrCodeCloudinaryId);
      }

      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/admin/payment-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to update settings');
        setUpdating(false);
        return;
      }

      setSettings(data.settings);
      setSuccess('Payment settings updated successfully');
      setUpdating(false);
    } catch (err) {
      setError(err.message);
      setUpdating(false);
    }
  };

  const handleQrCodeSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, and WebP are allowed.');
      return;
    }

    // Validate file size
    if (file.size > 2000000) {
      setError('File size exceeds 2MB limit.');
      return;
    }

    setSelectedQrFile(file);

    // Preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setQrCodePreview(event.target.result);
    };
    reader.readAsDataURL(file);

    setError('');
  };

  const handleUploadQrCode = async (e) => {
    e.preventDefault();

    if (!selectedQrFile) {
      setError('Please select a QR code image');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('qrCode', selectedQrFile);

      const response = await fetch('/api/admin/payment-settings/qr-code', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to upload QR code');
        setUploading(false);
        return;
      }

      setSuccess('QR code uploaded successfully');
      setSelectedQrFile(null);
      fetchSettings();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Urban Bites Admin</h1>
          <Link href="/dashboard/admin" className="text-blue-600 hover:text-blue-700">
            Back to Dashboard
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Payment Settings</h2>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Settings Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                UPI Payment Settings
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    UPI ID *
                  </label>
                  <input
                    type="text"
                    name="upiId"
                    value={formData.upiId}
                    onChange={handleChange}
                    required
                    placeholder="e.g., cafe@upi"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Example: yourname@phonepe or cafe@paytm
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Display Name *
                  </label>
                  <input
                    type="text"
                    name="paymentDisplayName"
                    value={formData.paymentDisplayName}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Urban Bites Cafe"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    This name will appear on the payment page
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Instructions
                  </label>
                  <textarea
                    name="paymentInstructions"
                    value={formData.paymentInstructions}
                    onChange={handleChange}
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g., Please scan the QR code and make payment using your UPI app..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Save Settings'}
                </button>
              </form>
            </div>
          </div>

          {/* QR Code Upload */}
          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Payment QR Code
              </h3>

              {/* QR Code Preview */}
              <div className="mb-6 bg-gray-100 rounded-lg p-4 flex items-center justify-center min-h-64">
                {qrCodePreview ? (
                  <img
                    src={qrCodePreview}
                    alt="QR Code Preview"
                    className="max-w-full max-h-64 rounded"
                  />
                ) : (
                  <div className="text-center text-gray-500">
                    <p>No QR code uploaded</p>
                  </div>
                )}
              </div>

              {/* Upload Form */}
              <form onSubmit={handleUploadQrCode} className="space-y-3">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleQrCodeSelect}
                    disabled={uploading}
                    className="hidden"
                    id="qr-input"
                  />

                  <label htmlFor="qr-input" className="cursor-pointer">
                    <svg
                      className="mx-auto h-8 w-8 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20a4 4 0 004 4h24a4 4 0 004-4V20m-18-8v16m-6-6l6 6 6-6"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="text-sm text-gray-600 mt-2">
                      {selectedQrFile
                        ? selectedQrFile.name
                        : 'Click to select'}
                    </p>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!selectedQrFile || uploading}
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload QR Code'}
                </button>
              </form>

              <p className="text-xs text-gray-500 mt-3 text-center">
                JPG, PNG or WebP up to 2MB
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
