'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    customerName: '',
    customerMobile: '',
    customerEmail: '',
    orderType: 'TAKEAWAY',
    tableNumber: '',
    specialInstructions: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, cartRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/cart'),
      ]);

      if (!userRes.ok || !cartRes.ok) {
        router.push('/login');
        return;
      }

      const userData = await userRes.json();
      const cartData = await cartRes.json();

      setUser(userData.user);
      setCart(cartData.cart);

      setFormData((prev) => ({
        ...prev,
        customerName: userData.user.fullName,
        customerMobile: userData.user.mobileNumber,
        customerEmail: userData.user.email,
      }));

      setError('');
    } catch (err) {
      setError('Failed to load checkout data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const calculateTotals = () => {
    if (!cart || !cart.items) return { subtotal: 0, total: 0 };

    let subtotal = 0;
    cart.items.forEach((item) => {
      const price = item.selectedVariant?.price || item.product.basePrice;
      subtotal += price * item.quantity;
    });

    return { subtotal, total: subtotal };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      // Validate table number for dine-in
      if (formData.orderType === 'DINE_IN' && !formData.tableNumber) {
        setError('Please select a table number for dine-in');
        setSubmitting(false);
        return;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderType: formData.orderType,
          tableNumber:
            formData.orderType === 'DINE_IN' ? Number(formData.tableNumber) : null,
          specialInstructions: formData.specialInstructions,
          idempotencyKey: `${Date.now()}-${Math.random()}`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create order');
        setSubmitting(false);
        return;
      }

      // Redirect to order success page
      router.push(`/order-success/${data.order._id}`);
    } catch (err) {
      setError('An error occurred while creating order');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-gray-900">
              Urban Bites
            </Link>
            <Link href="/cart" className="text-blue-600 hover:text-blue-700">
              Back to Cart
            </Link>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600 mb-4">Your cart is empty</p>
            <Link href="/menu" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Continue Shopping
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const totals = calculateTotals();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            Urban Bites
          </Link>
          <Link href="/cart" className="text-blue-600 hover:text-blue-700">
            Back to Cart
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Customer Information */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Customer Information
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        name="customerMobile"
                        value={formData.customerMobile}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="customerEmail"
                        value={formData.customerEmail}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Order Details */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Order Details
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Order Type *
                      </label>
                      <select
                        name="orderType"
                        value={formData.orderType}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="TAKEAWAY">Takeaway</option>
                        <option value="DINE_IN">Dine In</option>
                      </select>
                    </div>

                    {formData.orderType === 'DINE_IN' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Table Number *
                        </label>
                        <input
                          type="number"
                          name="tableNumber"
                          value={formData.tableNumber}
                          onChange={handleChange}
                          min="1"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          placeholder="e.g., 5"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Special Instructions
                      </label>
                      <textarea
                        name="specialInstructions"
                        value={formData.specialInstructions}
                        onChange={handleChange}
                        rows="3"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        placeholder="e.g., No onions, Extra spicy, etc."
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                >
                  {submitting ? 'Processing...' : 'Place Order'}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-20">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

              {/* Items */}
              <div className="space-y-3 mb-6 pb-6 border-b max-h-80 overflow-y-auto">
                {cart.items.map((item) => {
                  const price = item.selectedVariant?.price || item.product.basePrice;
                  return (
                    <div key={item._id} className="text-sm">
                      <div className="flex justify-between mb-1">
                        <span className="font-medium text-gray-900">
                          {item.product.name}
                        </span>
                        <span className="text-gray-900">
                          ₹{price * item.quantity}
                        </span>
                      </div>
                      {item.selectedVariant && (
                        <div className="text-gray-600 text-xs">
                          {item.selectedVariant.name} × {item.quantity}
                        </div>
                      )}
                      {!item.selectedVariant && (
                        <div className="text-gray-600 text-xs">
                          Qty: {item.quantity}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Totals */}
              <div className="space-y-3 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">₹{totals.subtotal}</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold mt-6">
                <span className="text-gray-900">Total</span>
                <span className="text-blue-600">₹{totals.total}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
