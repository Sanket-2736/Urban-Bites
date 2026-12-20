'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCircleExclamation,
  faBagShopping,
  faArrowRight,
  faReceipt,
} from '@fortawesome/free-solid-svg-icons';
import { emitCartUpdated } from '@/lib/events';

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
        fetch('/api/auth/me', { cache: 'no-store' }),
        fetch('/api/cart', { cache: 'no-store' }),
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
    } catch {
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

      emitCartUpdated();
      router.push(`/order-success/${data.order._id}`);
    } catch {
      setError('An error occurred while creating order');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#120E0C] pt-24">
        <div className="text-center space-y-3">
          <FontAwesomeIcon icon={faSpinner} spin className="w-8 h-8 text-[#D99B52]" />
          <p className="text-sm text-[#C8B9A6]">Loading checkout...</p>
        </div>
      </main>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20 px-4">
        <div className="max-w-xl mx-auto rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-12 text-center space-y-4">
          <FontAwesomeIcon icon={faBagShopping} className="w-10 h-10 text-[#D99B52]" />
          <h1 className="font-display text-2xl font-bold text-[#F5EFE6]">Your cart is empty</h1>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-[#D99B52] text-[#120E0C] px-6 py-3 rounded-xl font-semibold text-sm hover:bg-[#E8B77A]"
          >
            <span>Browse Menu</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>
    );
  }

  const totals = calculateTotals();

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-6 mb-8 border-b border-[#3A2E26] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow mb-2">
              <FontAwesomeIcon icon={faReceipt} className="w-3 h-3" />
              Final Step
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5EFE6]">
              Checkout
            </h1>
          </div>
          <Link href="/cart" className="text-sm font-medium text-[#D99B52] hover:text-[#E8B77A]">
            Back to Cart
          </Link>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <div className="glass-panel rounded-2xl p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#F5EFE6]">
                    Customer Information
                  </h2>
                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        name="customerMobile"
                        value={formData.customerMobile}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] text-sm font-mono focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="customerEmail"
                        value={formData.customerEmail}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-[#3A2E26]">
                  <h2 className="font-display text-2xl font-semibold text-[#F5EFE6]">
                    Order Details
                  </h2>
                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
                      Order Type *
                    </label>
                    <select
                      name="orderType"
                      value={formData.orderType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl bg-[#120E0C] border border-[#3A2E26] text-[#F5EFE6] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none"
                    >
                      <option value="TAKEAWAY">Takeaway</option>
                      <option value="DINE_IN">Dine In</option>
                    </select>
                  </div>

                  {formData.orderType === 'DINE_IN' && (
                    <div>
                      <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
                        Table Number *
                      </label>
                      <input
                        type="number"
                        name="tableNumber"
                        value={formData.tableNumber}
                        onChange={handleChange}
                        min="1"
                        placeholder="e.g., 5"
                        className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] text-sm font-mono focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
                      Special Instructions
                    </label>
                    <textarea
                      name="specialInstructions"
                      value={formData.specialInstructions}
                      onChange={handleChange}
                      rows={3}
                      placeholder="e.g., Less sugar, extra hot, no onions..."
                      className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#D99B52] text-[#120E0C] py-3.5 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm disabled:opacity-50 transition-colors"
                >
                  <FontAwesomeIcon
                    icon={submitting ? faSpinner : faArrowRight}
                    spin={submitting}
                    className="w-4 h-4"
                  />
                  <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="glass-panel rounded-2xl p-6 sticky top-28">
              <h2 className="font-display text-2xl font-bold text-[#F5EFE6] mb-5">
                Order Summary
              </h2>

              <div className="space-y-3 mb-5 pb-5 border-b border-[#3A2E26] max-h-80 overflow-y-auto">
                {cart.items.map((item) => {
                  const price = item.selectedVariant?.price || item.product.basePrice;
                  return (
                    <div key={item._id} className="text-sm">
                      <div className="flex justify-between gap-2 mb-0.5">
                        <span className="font-medium text-[#F5EFE6]">{item.product.name}</span>
                        <span className="font-mono tabular-nums text-[#E8B77A] shrink-0">
                          ₹{price * item.quantity}
                        </span>
                      </div>
                      <p className="text-xs text-[#9D8B7E] font-mono">
                        {item.selectedVariant ? `${item.selectedVariant.name} · ` : ''}
                        Qty: {item.quantity}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between text-sm pb-4 border-b border-[#3A2E26]">
                <span className="text-[#C8B9A6]">Subtotal</span>
                <span className="font-mono tabular-nums font-semibold text-[#F5EFE6]">
                  ₹{totals.subtotal}
                </span>
              </div>

              <div className="flex justify-between items-baseline mt-5">
                <span className="font-semibold text-[#F5EFE6]">Total</span>
                <span className="font-mono tabular-nums text-2xl font-bold text-[#D99B52]">
                  ₹{totals.total}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
