'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCircleExclamation,
  faReceipt,
  faArrowRight,
  faUtensils,
} from '@fortawesome/free-solid-svg-icons';

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders', { cache: 'no-store' });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      setOrders(data.orders || []);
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
          <p className="text-sm text-[#C8B9A6]">Loading orders...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-6 mb-8 border-b border-[#3A2E26]">
          <span className="eyebrow mb-2">
            <FontAwesomeIcon icon={faReceipt} className="w-3 h-3" />
            Your History
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5EFE6]">
            Order History
          </h1>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-12 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52]">
              <FontAwesomeIcon icon={faUtensils} className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#F5EFE6]">
              No orders yet
            </h2>
            <p className="text-sm text-[#9D8B7E]">
              When you place an order, you can track its status here.
            </p>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 bg-[#D99B52] text-[#120E0C] px-6 py-3 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm transition-colors"
            >
              <span>Start Ordering</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-6 hover:border-[#D99B52]/50 transition-colors"
              >
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 items-start mb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                      Order ID
                    </p>
                    <p className="font-mono text-sm font-semibold text-[#F5EFE6] mt-0.5">
                      {order.orderId}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                      Order Date
                    </p>
                    <p className="font-mono text-sm text-[#C8B9A6] mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                      Order Type
                    </p>
                    <p className="text-sm font-medium text-[#F5EFE6] mt-0.5">
                      {order.orderType === 'DINE_IN' ? 'Dine In' : 'Takeaway'}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                      Total Amount
                    </p>
                    <p className="font-mono tabular-nums text-lg font-bold text-[#D99B52] mt-0.5">
                      ₹{order.finalAmount}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                      Status
                    </p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold border ${
                        order.orderStatus === 'COMPLETED'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : order.orderStatus === 'CANCELLED'
                            ? 'bg-red-500/15 border-red-500/35 text-red-300'
                            : order.orderStatus === 'PAYMENT_PENDING'
                              ? 'bg-[#D99B52]/15 border-[#D99B52]/40 text-[#E8B77A]'
                              : 'bg-sky-500/15 border-sky-500/35 text-sky-300'
                      }`}
                    >
                      {order.orderStatus === 'PAYMENT_PENDING'
                        ? 'Payment Pending'
                        : order.orderStatus === 'DINE_IN'
                          ? 'Dine In'
                          : order.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#3A2E26] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-sm text-[#C8B9A6]">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#9D8B7E]">
                      Items ({order.items.length})
                    </p>
                    {order.items.slice(0, 2).map((item, index) => (
                      <p key={index}>
                        {item.productName}
                        {item.selectedVariant && (
                          <span className="text-[#9D8B7E]"> - {item.selectedVariant.name}</span>
                        )}{' '}
                        × {item.quantity}
                      </p>
                    ))}
                    {order.items.length > 2 && (
                      <p className="text-xs text-[#9D8B7E]">
                        +{order.items.length - 2} more items
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/order-details/${order._id}`}
                    className="inline-flex items-center gap-2 text-[#D99B52] hover:text-[#E8B77A] font-semibold text-sm shrink-0"
                  >
                    <span>View Details</span>
                    <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
