'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBagShopping,
  faSpinner,
  faCircleExclamation,
  faPlus,
  faMinus,
  faTrash,
  faArrowRight,
  faMugHot,
} from '@fortawesome/free-solid-svg-icons';
import { emitCartUpdated } from '@/lib/events';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart', { cache: 'no-store' });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch cart');
      }

      const data = await response.json();
      setCart(data.cart);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating((prev) => ({ ...prev, [itemId]: true }));

    try {
      const response = await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (!response.ok) {
        throw new Error('Failed to update quantity');
      }

      const data = await response.json();
      setCart(data.cart);
      emitCartUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  const handleRemoveItem = async (itemId) => {
    setUpdating((prev) => ({ ...prev, [itemId]: true }));

    try {
      const response = await fetch(`/api/cart/${itemId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to remove item');
      }

      const data = await response.json();
      setCart(data.cart);
      emitCartUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating((prev) => ({ ...prev, [itemId]: false }));
    }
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

  const totals = calculateTotals();

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#120E0C] pt-24">
        <div className="text-center space-y-3">
          <FontAwesomeIcon icon={faSpinner} spin className="w-8 h-8 text-[#D99B52]" />
          <p className="text-sm text-[#C8B9A6]">Loading your cart...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-6 mb-8 border-b border-[#3A2E26]">
          <span className="eyebrow mb-2">
            <FontAwesomeIcon icon={faBagShopping} className="w-3 h-3" />
            Your Selection
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5EFE6]">
            Shopping Cart
          </h1>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            {!cart || cart.items.length === 0 ? (
              <div className="rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-12 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52]">
                  <FontAwesomeIcon icon={faBagShopping} className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#F5EFE6]">
                  Your cart is empty
                </h2>
                <p className="text-sm text-[#9D8B7E]">
                  Explore our freshly pulled espresso and warm bakery items.
                </p>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] transition-colors"
                >
                  <span>Browse Menu</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.items.map((item) => {
                  const price = item.selectedVariant?.price || item.product.basePrice;
                  const itemTotal = price * item.quantity;

                  return (
                    <div
                      key={item._id}
                      className="rounded-xl bg-[#1C1613] border border-[#3A2E26] p-4 sm:p-5 flex gap-4 hover:border-[#D99B52]/45 transition-colors"
                    >
                      <div className="w-24 h-24 rounded-lg bg-[#241C18] border border-[#3A2E26] overflow-hidden shrink-0 flex items-center justify-center">
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FontAwesomeIcon icon={faMugHot} className="w-6 h-6 text-[#6B5847]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-display text-xl font-semibold text-[#F5EFE6] truncate">
                          {item.product.name}
                        </h3>

                        {item.selectedVariant && (
                          <p className="text-xs font-mono text-[#D99B52] mt-0.5">
                            Variant: {item.selectedVariant.name}
                          </p>
                        )}

                        <p className="text-sm text-[#C8B9A6] font-mono tabular-nums mt-1">
                          ₹{price} each
                        </p>

                        <div className="mt-3 inline-flex items-center rounded-lg border border-[#3A2E26] bg-[#120E0C] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                            disabled={updating[item._id] || item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="px-3 py-1.5 text-[#C8B9A6] hover:text-[#F5EFE6] hover:bg-[#261E1A] disabled:opacity-40"
                          >
                            <FontAwesomeIcon icon={faMinus} className="w-3 h-3" />
                          </button>
                          <span className="px-3.5 py-1.5 font-mono text-sm text-[#F5EFE6] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                            disabled={updating[item._id]}
                            aria-label="Increase quantity"
                            className="px-3 py-1.5 text-[#C8B9A6] hover:text-[#F5EFE6] hover:bg-[#261E1A] disabled:opacity-40"
                          >
                            <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right flex flex-col justify-between shrink-0">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                            Total
                          </p>
                          <p className="font-mono tabular-nums text-xl font-bold text-[#D99B52]">
                            ₹{itemTotal}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item._id)}
                          disabled={updating[item._id]}
                          className="inline-flex items-center justify-end gap-1.5 text-red-400 hover:text-red-300 text-xs font-medium disabled:opacity-50"
                        >
                          <FontAwesomeIcon icon={faTrash} className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Summary */}
          {cart && cart.items.length > 0 && (
            <div className="lg:col-span-1">
              <div className="glass-panel rounded-2xl p-6 sticky top-28 space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">
                  Order Summary
                </h2>

                <div className="space-y-3 pb-5 border-b border-[#3A2E26] text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#C8B9A6]">Subtotal</span>
                    <span className="font-mono tabular-nums font-semibold text-[#F5EFE6]">
                      ₹{totals.subtotal}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline text-lg">
                  <span className="font-semibold text-[#F5EFE6]">Total</span>
                  <span className="font-mono tabular-nums text-2xl font-bold text-[#D99B52]">
                    ₹{totals.total}
                  </span>
                </div>

                <div className="space-y-2.5 pt-2">
                  <Link
                    href="/checkout"
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#D99B52] text-[#120E0C] py-3 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm transition-colors"
                  >
                    <span>Proceed to Checkout</span>
                    <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/menu"
                    className="w-full block text-center border border-[#3A2E26] text-[#C8B9A6] py-2.5 rounded-xl hover:border-[#D99B52] hover:text-[#F5EFE6] font-medium text-sm transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
