'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function PaymentPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchData();
  }, [orderId]);

  const fetchData = async () => {
    try {
      const [orderRes, settingsRes] = await Promise.all([
        fetch(`/api/orders/${orderId}`),
        fetch('/api/payment/settings'),
      ]);

      if (!orderRes.ok) {
        if (orderRes.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch order');
      }

      if (!settingsRes.ok) {
        throw new Error('Payment settings not configured');
      }

      const orderData = await orderRes.json();
      const settingsData = await settingsRes.json();

      setOrder(orderData.order);
      setPaymentSettings(settingsData.settings);

      // Check if payment already submitted
      if (orderData.order.paymentStatus !== 'PENDING') {
        setSubmitted(true);
      }

      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, and WebP are allowed.');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5000000) {
      setError('File size exceeds 5MB limit.');
      return;
    }

    setSelectedFile(file);
    setError('');
  };

  const handleUploadScreenshot = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setError('Please select a screenshot file');
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('orderId', orderId);
      formData.append('screenshot', selectedFile);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', async () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          setSubmitted(true);
          setSelectedFile(null);
          setUploadProgress(0);
          
          // Refresh order data
          fetchData();
        } else {
          const response = JSON.parse(xhr.responseText);
          setError(response.error || 'Upload failed');
          setUploading(false);
        }
      });

      xhr.addEventListener('error', () => {
        setError('Upload failed. Please try again.');
        setUploading(false);
      });

      xhr.open('POST', '/api/payment/upload-screenshot');
      xhr.send(formData);
    } catch (err) {
      setError(err.message);
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (!order || !paymentSettings) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link href="/" className="text-2xl font-bold text-gray-900">
              Urban Bites
            </Link>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-red-600 mb-4">{error || 'Payment details not found'}</p>
            <Link href="/orders" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Back to Orders
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            Urban Bites
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Payment</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {submitted ? (
          // Payment Submitted Confirmation
          <div className="bg-white rounded-lg shadow p-8 text-center mb-8">
            <div className="mb-4">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-blue-100">
                <svg
                  className="h-8 w-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Payment Submitted!
            </h2>

            <p className="text-gray-600 mb-4">
              Thank you for your payment. Your screenshot has been submitted for verification.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-2">
                <strong>Order ID:</strong> {order.orderId}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Amount:</strong> ₹{order.finalAmount}
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Verification Pending:</strong> Your order will be confirmed once the cafe owner verifies your payment.
              </p>
            </div>

            <div className="space-y-3">
              <Link
                href="/orders"
                className="block bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium"
              >
                View Order History
              </Link>
              <Link
                href="/menu"
                className="block border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 font-medium"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          // Payment Form
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Instructions */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Payment Instructions
                </h2>

                <div className="space-y-4 text-gray-700">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 font-bold text-blue-600">1.</div>
                    <div>
                      <p className="font-medium">Scan the QR Code</p>
                      <p className="text-sm text-gray-600">
                        Use Google Pay, PhonePe, Paytm, or any UPI app to scan the QR code.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 font-bold text-blue-600">2.</div>
                    <div>
                      <p className="font-medium">Enter Amount</p>
                      <p className="text-sm text-gray-600">
                        Enter the amount ₹{order.finalAmount} when prompted.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 font-bold text-blue-600">3.</div>
                    <div>
                      <p className="font-medium">Complete Payment</p>
                      <p className="text-sm text-gray-600">
                        Enter your UPI PIN to complete the payment.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 font-bold text-blue-600">4.</div>
                    <div>
                      <p className="font-medium">Upload Screenshot</p>
                      <p className="text-sm text-gray-600">
                        Take a screenshot of the payment confirmation and upload it below.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload Section */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Upload Payment Screenshot
                </h2>

                <form onSubmit={handleUploadScreenshot} className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileSelect}
                      disabled={uploading}
                      className="hidden"
                      id="screenshot-input"
                    />

                    <label
                      htmlFor="screenshot-input"
                      className="cursor-pointer"
                    >
                      <div className="text-center">
                        <svg
                          className="mx-auto h-12 w-12 text-gray-400"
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
                        <p className="mt-2 text-sm text-gray-600">
                          {selectedFile
                            ? `Selected: ${selectedFile.name}`
                            : 'Click to select or drag and drop'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          JPG, PNG or WebP up to 5MB
                        </p>
                      </div>
                    </label>
                  </div>

                  {uploading && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!selectedFile || uploading}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? `Uploading... ${Math.round(uploadProgress)}%` : 'Upload Screenshot'}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column - QR Code & Order Details */}
            <div>
              {/* QR Code */}
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">
                  Scan to Pay
                </h3>

                <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
                  <img
                    src="/qr.png"
                    alt="Payment QR Code"
                    className="w-full max-w-xs"
                  />
                </div>

                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>UPI ID:</strong>
                  </p>
                  <p className="text-lg font-mono font-bold text-gray-900 break-all">
                    {paymentSettings.upiId}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    {paymentSettings.paymentDisplayName}
                  </p>
                </div>
              </div>

              {/* Order Details */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Order Details
                </h3>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order ID</span>
                    <span className="font-mono font-bold text-sm">
                      {order.orderId}
                    </span>
                  </div>

                  <div className="border-t pt-3 flex justify-between">
                    <span className="text-gray-600">Amount</span>
                    <span className="text-xl font-bold text-blue-600">
                      ₹{order.finalAmount}
                    </span>
                  </div>

                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Items</strong>
                    </p>
                    <div className="space-y-1 text-sm">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <p key={idx} className="text-gray-700">
                          {item.productName} × {item.quantity}
                        </p>
                      ))}
                      {order.items.length > 3 && (
                        <p className="text-gray-600">
                          +{order.items.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
