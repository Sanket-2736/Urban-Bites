'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCircleCheck,
  faCircleExclamation,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons';

export const dynamic = 'force-dynamic';

export default function OrderSuccessPage() {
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
      const response = await fetch(`/api/orders/${orderId}`, { cache: 'no-store' });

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
      <main className="min-h-screen flex items-center justify-center bg-[#120E0C] pt-24">
        <div className="text-center space-y-3">
          <FontAwesomeIcon icon={faSpinner} spin className="w-8 h-8 text-[#D99B52]" />
          <p className="text-sm text-[#C8B9A6]">Loading order...</p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20 px-4">
        <div className="max-w-lg mx-auto rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-10 text-center space-y-4">
          <FontAwesomeIcon icon={faCircleExclamation} className="w-8 h-8 text-red-400" />
          <p className="text-red-200">{error || 'Order not found'}</p>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-[#D99B52] text-[#120E0C] px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#E8B77A]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Success Banner */}
        <div className="glass-panel rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <FontAwesomeIcon icon={faCircleCheck} className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6]">
            Order Placed Successfully
          </h1>
          <p className="text-[#C8B9A6] text-sm">
            Thank you for your order. Your freshly crafted bites and coffee will be prepared soon.
          </p>
          <p className="font-mono text-lg sm:text-xl font-bold text-[#D99B52]">
            Order ID: {order.orderId}
          </p>
        </div>

        {/* Details */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">Order Details</h2>

          <div className="grid grid-cols-2 gap-5 text-sm">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                Order Type
              </p>
              <p className="font-semibold text-[#F5EFE6] mt-0.5">
                {order.orderType === 'DINE_IN' ? 'Dine In' : 'Takeaway'}
              </p>
            </div>
            {order.orderType === 'DINE_IN' && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                  Table Number
                </p>
                <p className="font-mono font-semibold text-[#F5EFE6] mt-0.5">
                  {order.tableNumber}
                </p>
              </div>
            )}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                Order Time
              </p>
              <p className="font-mono text-xs text-[#C8B9A6] mt-0.5">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                Status
              </p>
              <p className="font-mono font-semibold text-[#E8B77A] mt-0.5">
                {order.orderStatus === 'PAYMENT_PENDING'
                  ? 'Waiting for Payment'
                  : order.orderStatus}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#3A2E26]">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#D99B52] mb-2">
              Items
            </h3>
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex justify-between p-3.5 bg-[#120E0C]/70 border border-[#3A2E26] rounded-xl text-sm"
              >
                <div>
                  <p className="font-medium text-[#F5EFE6]">{item.productName}</p>
                  {item.selectedVariant && (
                    <p className="text-xs font-mono text-[#D99B52]">
                      {item.selectedVariant.name}
                    </p>
                  )}
                  <p className="text-xs text-[#9D8B7E] font-mono">Qty: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono tabular-nums font-semibold text-[#F5EFE6]">
                    ₹{item.itemTotal}
                  </p>
                  <p className="text-xs text-[#9D8B7E] font-mono">
                    ₹{item.pricePerItem} each
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#3A2E26] pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#C8B9A6]">Subtotal</span>
              <span className="font-mono tabular-nums font-semibold text-[#F5EFE6]">
                ₹{order.subtotal}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span className="text-[#F5EFE6]">Total Amount</span>
              <span className="font-mono tabular-nums text-[#D99B52]">
                ₹{order.finalAmount}
              </span>
            </div>
          </div>

          {order.specialInstructions && (
            <div className="p-4 rounded-xl bg-[#120E0C] border border-[#D99B52]/35 text-sm text-[#C8B9A6]">
              <strong className="text-[#E8B77A]">Special Instructions:</strong>{' '}
              {order.specialInstructions}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Link
            href={`/payment/${order._id}`}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#D99B52] text-[#120E0C] py-3.5 rounded-xl hover:bg-[#E8B77A] font-semibold text-base transition-colors"
          >
            <span>Proceed to Payment</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
          </Link>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/orders"
              className="text-center border border-[#3A2E26] text-[#F5EFE6] py-3 rounded-xl hover:border-[#D99B52] hover:text-[#D99B52] font-medium text-sm transition-colors"
            >
              View All Orders
            </Link>
            <Link
              href="/menu"
              className="text-center border border-[#3A2E26] text-[#C8B9A6] py-3 rounded-xl hover:border-[#D99B52] hover:text-[#F5EFE6] font-medium text-sm transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
