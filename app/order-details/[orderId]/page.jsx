'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCircleExclamation,
  faArrowLeft,
  faArrowRight,
  faReceipt,
} from '@fortawesome/free-solid-svg-icons';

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
          <p className="text-sm text-[#C8B9A6]">Loading order details...</p>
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
            href="/orders"
            className="inline-flex items-center gap-2 bg-[#D99B52] text-[#120E0C] px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#E8B77A]"
          >
            Back to Orders
          </Link>
        </div>
      </main>
    );
  }

  const getStatusClasses = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300';
      case 'CANCELLED':
        return 'bg-red-500/15 border-red-500/35 text-red-300';
      case 'PAYMENT_PENDING':
        return 'bg-[#D99B52]/15 border-[#D99B52]/40 text-[#E8B77A]';
      case 'READY':
        return 'bg-sky-500/15 border-sky-500/35 text-sky-300';
      default:
        return 'bg-[#261E1A] border-[#3A2E26] text-[#C8B9A6]';
    }
  };

  const getStatusDisplay = (status) => {
    if (status === 'PAYMENT_PENDING') return 'Payment Pending';
    return status.replace(/_/g, ' ');
  };

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="pb-6 border-b border-[#3A2E26] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow mb-2">
              <FontAwesomeIcon icon={faReceipt} className="w-3 h-3" />
              Receipt
            </span>
            <h1 className="font-display text-4xl font-bold text-[#F5EFE6]">
              Order Details
            </h1>
          </div>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm text-[#D99B52] hover:text-[#E8B77A] font-medium"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
            <span>Back to Orders</span>
          </Link>
        </div>

        {/* Order Header Card */}
        <div className="glass-panel rounded-2xl p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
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
                Order Time
              </p>
              <p className="font-mono text-sm text-[#C8B9A6] mt-0.5">
                {new Date(order.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                Status
              </p>
              <span
                className={`inline-block px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold border mt-1 ${getStatusClasses(
                  order.orderStatus
                )}`}
              >
                {getStatusDisplay(order.orderStatus)}
              </span>
            </div>
          </div>

          <div className="border-t border-[#3A2E26] pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-semibold text-[#F5EFE6] mb-2">
                Customer Information
              </h3>
              <p className="text-[#C8B9A6]">
                <strong className="text-[#F5EFE6]">Name:</strong> {order.customerName}
              </p>
              <p className="text-[#C8B9A6]">
                <strong className="text-[#F5EFE6]">Email:</strong> {order.customerEmail}
              </p>
              <p className="text-[#C8B9A6] font-mono">
                <strong className="text-[#F5EFE6] font-sans">Mobile:</strong> {order.customerMobile}
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-semibold text-[#F5EFE6] mb-2">
                Order Information
              </h3>
              <p className="text-[#C8B9A6]">
                <strong className="text-[#F5EFE6]">Type:</strong>{' '}
                {order.orderType === 'DINE_IN' ? 'Dine In' : 'Takeaway'}
              </p>
              {order.orderType === 'DINE_IN' && (
                <p className="text-[#C8B9A6]">
                  <strong className="text-[#F5EFE6]">Table:</strong> {order.tableNumber}
                </p>
              )}
              <p className="text-[#C8B9A6]">
                <strong className="text-[#F5EFE6]">Payment Status:</strong>{' '}
                <span
                  className={`inline-block px-2 py-0.5 rounded font-mono text-xs border ${
                    order.paymentStatus === 'PENDING'
                      ? 'bg-[#D99B52]/15 border-[#D99B52]/40 text-[#E8B77A]'
                      : order.paymentStatus === 'PAID'
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                        : 'bg-red-500/15 border-red-500/35 text-red-300'
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-display text-2xl font-semibold text-[#F5EFE6] mb-4">
            Ordered Items
          </h3>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-start p-4 bg-[#120E0C]/70 border border-[#3A2E26] rounded-xl"
              >
                <div>
                  <p className="font-semibold text-[#F5EFE6]">{item.productName}</p>
                  {item.selectedVariant && (
                    <p className="text-xs font-mono text-[#D99B52] mt-0.5">
                      Variant: {item.selectedVariant.name}
                    </p>
                  )}
                  <p className="text-xs text-[#9D8B7E] font-mono mt-1">
                    Qty: {item.quantity} · ₹{item.pricePerItem} each
                  </p>
                </div>
                <p className="font-mono tabular-nums text-lg font-bold text-[#D99B52]">
                  ₹{item.itemTotal}
                </p>
              </div>
            ))}
          </div>
        </div>

        {order.specialInstructions && (
          <div className="rounded-2xl bg-[#1C1613] border border-[#D99B52]/40 p-6">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#D99B52] mb-2">
              Special Instructions
            </h3>
            <p className="text-sm text-[#F5EFE6]">{order.specialInstructions}</p>
          </div>
        )}

        {/* Total */}
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex justify-between items-center border-b border-[#3A2E26] pb-4 mb-4 text-sm">
            <span className="text-[#C8B9A6]">Subtotal</span>
            <span className="font-mono tabular-nums font-semibold text-[#F5EFE6]">
              ₹{order.subtotal}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-lg font-bold text-[#F5EFE6]">Total Amount</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#D99B52]">
              ₹{order.finalAmount}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/orders"
            className="text-center border border-[#3A2E26] text-[#F5EFE6] py-3 rounded-xl hover:border-[#D99B52] hover:text-[#D99B52] font-medium text-sm transition-colors"
          >
            Back to Order History
          </Link>
          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 bg-[#D99B52] text-[#120E0C] py-3 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm transition-colors"
          >
            <span>Place Another Order</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </main>
  );
}
