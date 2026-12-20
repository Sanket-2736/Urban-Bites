'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCircleCheck,
  faCircleExclamation,
  faCloudArrowUp,
  faQrcode,
} from '@fortawesome/free-solid-svg-icons';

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
        fetch(`/api/orders/${orderId}`, { cache: 'no-store' }),
        fetch('/api/payment/settings', { cache: 'no-store' }),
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

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, and WebP are allowed.');
      return;
    }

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

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', async () => {
        if (xhr.status === 200) {
          setSubmitted(true);
          setSelectedFile(null);
          setUploadProgress(0);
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
      <main className="min-h-screen flex items-center justify-center bg-[#120E0C] pt-24">
        <div className="text-center space-y-3">
          <FontAwesomeIcon icon={faSpinner} spin className="w-8 h-8 text-[#D99B52]" />
          <p className="text-sm text-[#C8B9A6]">Loading payment details...</p>
        </div>
      </main>
    );
  }

  if (!order || !paymentSettings) {
    return (
      <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20 px-4">
        <div className="max-w-lg mx-auto rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-10 text-center space-y-4">
          <FontAwesomeIcon icon={faCircleExclamation} className="w-8 h-8 text-red-400" />
          <p className="text-red-200">{error || 'Payment details not found'}</p>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 bg-[#D99B52] text-[#120E0C] px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#E8B77A]"
          >
            Back to Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-6 mb-8 border-b border-[#3A2E26]">
          <span className="eyebrow mb-2">
            <FontAwesomeIcon icon={faQrcode} className="w-3 h-3" />
            UPI Payment
          </span>
          <h1 className="font-display text-4xl font-bold text-[#F5EFE6]">Payment</h1>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="glass-panel rounded-2xl p-8 sm:p-10 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <FontAwesomeIcon icon={faCircleCheck} className="w-8 h-8" />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#F5EFE6]">
              Payment Submitted
            </h2>
            <p className="text-sm text-[#C8B9A6] max-w-md mx-auto">
              Thank you for your payment. Your screenshot has been submitted for verification.
            </p>
            <div className="bg-[#120E0C]/80 border border-[#3A2E26] rounded-xl p-4 max-w-sm mx-auto text-sm space-y-1 font-mono">
              <p>
                <span className="text-[#9D8B7E]">Order ID:</span>{' '}
                <strong className="text-[#F5EFE6]">{order.orderId}</strong>
              </p>
              <p>
                <span className="text-[#9D8B7E]">Amount:</span>{' '}
                <strong className="text-[#D99B52]">₹{order.finalAmount}</strong>
              </p>
            </div>
            <div className="bg-[#2A2012] border border-[#D99B52]/35 rounded-xl p-4 max-w-md mx-auto text-xs text-[#E8B77A]">
              <strong>Verification Pending:</strong> Your order will be confirmed once the cafe verifies your payment.
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href="/orders"
                className="bg-[#D99B52] text-[#120E0C] px-6 py-3 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm"
              >
                View Order History
              </Link>
              <Link
                href="/menu"
                className="border border-[#3A2E26] text-[#F5EFE6] px-6 py-3 rounded-xl hover:border-[#D99B52] hover:text-[#D99B52] font-medium text-sm"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">
                  Payment Instructions
                </h2>
                <div className="space-y-3 text-sm">
                  {[
                    {
                      num: '1',
                      title: 'Scan the QR Code',
                      desc: 'Use Google Pay, PhonePe, Paytm, or any UPI app to scan the QR code.',
                    },
                    {
                      num: '2',
                      title: 'Enter Amount',
                      desc: `Enter ₹${order.finalAmount} when prompted.`,
                    },
                    {
                      num: '3',
                      title: 'Complete Payment',
                      desc: 'Enter your UPI PIN to complete the payment.',
                    },
                    {
                      num: '4',
                      title: 'Upload Screenshot',
                      desc: 'Take a screenshot of the confirmation and upload it below.',
                    },
                  ].map((step) => (
                    <div key={step.num} className="flex gap-3.5">
                      <span className="w-7 h-7 rounded-full bg-[#D99B52]/15 border border-[#D99B52]/40 font-mono text-xs font-bold text-[#D99B52] flex items-center justify-center shrink-0">
                        {step.num}
                      </span>
                      <div>
                        <p className="font-semibold text-[#F5EFE6]">{step.title}</p>
                        <p className="text-[#C8B9A6] text-xs mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">
                  Upload Payment Screenshot
                </h2>
                <form onSubmit={handleUploadScreenshot} className="space-y-4">
                  <div className="border-2 border-dashed border-[#3A2E26] hover:border-[#D99B52]/60 rounded-xl p-8 text-center transition-colors bg-[#120E0C]/50">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileSelect}
                      disabled={uploading}
                      className="hidden"
                      id="screenshot-input"
                    />
                    <label htmlFor="screenshot-input" className="cursor-pointer block space-y-2">
                      <FontAwesomeIcon
                        icon={faCloudArrowUp}
                        className="w-10 h-10 text-[#D99B52] mx-auto"
                      />
                      <p className="text-sm text-[#F5EFE6] font-medium">
                        {selectedFile
                          ? `Selected: ${selectedFile.name}`
                          : 'Click to select a payment screenshot'}
                      </p>
                      <p className="text-xs text-[#9D8B7E]">JPG, PNG or WebP up to 5MB</p>
                    </label>
                  </div>

                  {uploading && (
                    <div className="w-full bg-[#261E1A] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[#D99B52] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!selectedFile || uploading}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#D99B52] text-[#120E0C] py-3 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FontAwesomeIcon
                      icon={uploading ? faSpinner : faCloudArrowUp}
                      spin={uploading}
                      className="w-4 h-4"
                    />
                    <span>
                      {uploading ? `Uploading... ${Math.round(uploadProgress)}%` : 'Upload Screenshot'}
                    </span>
                  </button>
                </form>
              </div>
            </div>

            <div className="space-y-6">
              <div className="glass-panel rounded-2xl p-6 text-center space-y-4">
                <h3 className="font-display text-xl font-bold text-[#F5EFE6]">Scan to Pay</h3>
                <div className="bg-white rounded-xl p-3 flex items-center justify-center">
                  <img src="/qr.png" alt="Payment QR Code" className="w-full max-w-[220px]" />
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                    UPI ID
                  </p>
                  <p className="font-mono text-sm font-bold text-[#D99B52] break-all">
                    {paymentSettings.upiId}
                  </p>
                  <p className="text-xs text-[#C8B9A6]">
                    {paymentSettings.paymentDisplayName}
                  </p>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6 space-y-3 text-sm">
                <h3 className="font-display text-xl font-bold text-[#F5EFE6]">Order Details</h3>
                <div className="flex justify-between">
                  <span className="text-[#9D8B7E]">Order ID</span>
                  <span className="font-mono font-semibold text-[#F5EFE6]">{order.orderId}</span>
                </div>
                <div className="border-t border-[#3A2E26] pt-3 flex justify-between items-baseline">
                  <span className="text-[#9D8B7E]">Amount</span>
                  <span className="font-mono tabular-nums text-xl font-bold text-[#D99B52]">
                    ₹{order.finalAmount}
                  </span>
                </div>
                <div className="border-t border-[#3A2E26] pt-3 space-y-1 text-xs text-[#C8B9A6]">
                  <p className="font-mono uppercase tracking-wider text-[#9D8B7E] mb-1.5">Items</p>
                  {order.items.slice(0, 3).map((item, idx) => (
                    <p key={idx}>
                      {item.productName} × {item.quantity}
                    </p>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-[#9D8B7E]">+{order.items.length - 3} more</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
