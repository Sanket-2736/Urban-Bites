'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`);

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch order');
      }

      const data = await response.json();
      setOrder(data.order);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-gray-900">
              Urban Bites
            </Link>
            <Link href="/orders" className="text-blue-600 hover:text-blue-700">
              Back to Orders
            </Link>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-red-600 mb-4">{error || 'Order not found'}</p>
            <Link href="/orders" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Back to Orders
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'PAYMENT_PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'READY':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDisplay = (status) => {
    if (status === 'PAYMENT_PENDING') return 'Payment Pending';
    return status.replace(/_/g, ' ');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            Urban Bites
          </Link>
          <Link href="/orders" className="text-blue-600 hover:text-blue-700">
            Back to Orders
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Order Details
        </h1>

        {/* Order Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div>
              <p className="text-sm text-gray-600">Order ID</p>
              <p className="text-lg font-semibold text-gray-900">
                {order.orderId}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Order Date</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Order Time</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(order.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p
                className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${getStatusColor(order.orderStatus)}`}
              >
                {getStatusDisplay(order.orderStatus)}
              </p>
            </div>
          </div>

          <div className="border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Customer Information
              </h3>
              <div className="space-y-2">
                <p className="text-gray-600">
                  <strong>Name:</strong> {order.customerName}
                </p>
                <p className="text-gray-600">
                  <strong>Email:</strong> {order.customerEmail}
                </p>
                <p className="text-gray-600">
                  <strong>Mobile:</strong> {order.customerMobile}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Order Information
              </h3>
              <div className="space-y-2">
                <p className="text-gray-600">
                  <strong>Type:</strong>{' '}
                  {order.orderType === 'DINE_IN' ? 'Dine In' : 'Takeaway'}
                </p>
                {order.orderType === 'DINE_IN' && (
                  <p className="text-gray-600">
                    <strong>Table:</strong> {order.tableNumber}
                  </p>
                )}
                <p className="text-gray-600">
                  <strong>Payment Status:</strong>{' '}
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      order.paymentStatus === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : order.paymentStatus === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Ordered Items
          </h3>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-start p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex-grow">
                  <p className="font-semibold text-gray-900">
                    {item.productName}
                  </p>
                  {item.selectedVariant && (
                    <p className="text-sm text-gray-600 mt-1">
                      Variant: <strong>{item.selectedVariant.name}</strong>
                    </p>
                  )}
                  <p className="text-sm text-gray-600 mt-1">
                    Quantity: <strong>{item.quantity}</strong>
                  </p>
                  <p className="text-sm text-gray-600">
                    Unit Price: <strong>₹{item.pricePerItem}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    ₹{item.itemTotal}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Special Instructions */}
        {order.specialInstructions && (
          <div className="bg-blue-50 rounded-lg shadow p-6 mb-8 border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Special Instructions
            </h3>
            <p className="text-blue-800">{order.specialInstructions}</p>
          </div>
        )}

        {/* Order Total */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex justify-between items-center border-b pb-4 mb-4">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-semibold text-gray-900">₹{order.subtotal}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xl font-bold text-gray-900">Total Amount</span>
            <span className="text-2xl font-bold text-blue-600">
              ₹{order.finalAmount}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link
            href="/orders"
            className="block text-center border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 font-medium"
          >
            Back to Order History
          </Link>
          <Link
            href="/menu"
            className="block text-center bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
          >
            Place Another Order
          </Link>
        </div>
      </main>
    </div>
  );
}
