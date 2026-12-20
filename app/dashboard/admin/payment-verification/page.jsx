'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faCircleCheck, faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import styles from './paymentVerification.module.css';

export default function PaymentVerificationPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [screenshotUrl, setScreenshotUrl] = useState(null);
  const [loadingScreenshot, setLoadingScreenshot] = useState(false);
  const [verificationRemark, setVerificationRemark] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [filters, setFilters] = useState({
    status: 'SUBMITTED',
  });

  useEffect(() => {
    fetchOrders();
  }, [page, filters]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);

      if (filters.status) params.append('status', filters.status);

      const response = await fetch(`/api/admin/payment-verification?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      setOrders(data.orders);
      setTotalPages(data.pagination.pages);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewScreenshot = async (order) => {
    setSelectedOrder(order);
    setScreenshotUrl(null);
    setVerificationRemark('');
    setLoadingScreenshot(true);

    try {
      const response = await fetch(
        `/api/admin/payment-screenshots/${order._id}`
      );

      if (!response.ok) {
        throw new Error('Failed to get screenshot URL');
      }

      const data = await response.json();
      setScreenshotUrl(data.signedUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingScreenshot(false);
    }
  };

  const handleVerifyPayment = async (verificationStatus) => {
    if (!selectedOrder) return;

    if (!verificationRemark.trim()) {
      alert('Please add remarks for verification');
      return;
    }

    try {
      setVerifying(true);

      const response = await fetch('/api/admin/payment-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder._id,
          verificationStatus,
          remarks: verificationRemark,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to verify payment');
      }

      // Refresh orders list
      setSelectedOrder(null);
      setScreenshotUrl(null);
      fetchOrders();
      alert(`Payment ${verificationStatus} successfully`);
    } catch (err) {
      alert(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleFilterChange = (e) => {
    const { value } = e.target;
    setFilters({ status: value });
    setPage(1);
  };

  return (
    <div className={styles.paymentVerification}>
      {/* Header */}
      <div className={styles.header}>
        <h2>Payment Verification</h2>
        <select
          value={filters.status}
          onChange={handleFilterChange}
          className={styles.select}
        >
          <option value="SUBMITTED">Pending Verification</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className={styles.loading}>Loading orders...</div>
      ) : error ? (
        <div className={styles.error}>Error: {error}</div>
      ) : orders.length === 0 ? (
        <div className={styles.noData}>No orders found</div>
      ) : (
        <>
          <div className={styles.ordersList}>
            {orders.map((order) => (
              <div key={order._id} className={styles.orderCard}>
                <div className={styles.cardHeader}>
                  <div>
                    <h3>{order.orderId}</h3>
                    <p className={styles.customerName}>{order.customerName}</p>
                  </div>
                  <div className={styles.cardAmount}>
                    <div className={styles.amount}>₹{order.finalAmount}</div>
                    <div className={styles.time}>
                      {new Date(order.paymentScreenshot.uploadedAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Mobile:</span>
                    <span>{order.customerMobile}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Items:</span>
                    <span>{order.items.length} item(s)</span>
                  </div>
                  {order.paymentVerification && (
                    <div className={styles.infoRow}>
                      <span className={styles.label}>Status:</span>
                      <span
                        className={styles.badge}
                        style={{
                          backgroundColor:
                            order.paymentVerification.verificationStatus === 'VERIFIED'
                              ? '#27ae60'
                              : '#e74c3c',
                        }}
                      >
                        {order.paymentVerification.verificationStatus}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleViewScreenshot(order)}
                  className={styles.viewBtn}
                >
                  View Screenshot
                </button>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className={styles.pagination}>
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className={styles.paginationBtn}
            >
              Previous
            </button>

            <span className={styles.pageInfo}>
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className={styles.paginationBtn}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Screenshot Modal */}
      {selectedOrder && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{selectedOrder.orderId}</h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className={styles.closeBtn}
                aria-label="Close modal"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className={styles.modalBody}>
              {loadingScreenshot ? (
                <div className={styles.screenshotLoading}>Loading screenshot...</div>
              ) : screenshotUrl ? (
                <>
                  {/* Order Summary */}
                  <div className={styles.orderSummary}>
                    <div className={styles.summaryRow}>
                      <span>Customer:</span>
                      <strong>{selectedOrder.customerName}</strong>
                    </div>
                    <div className={styles.summaryRow}>
                      <span>Mobile:</span>
                      <strong>{selectedOrder.customerMobile}</strong>
                    </div>
                    <div className={styles.summaryRow}>
                      <span>Order Amount:</span>
                      <strong className={styles.amount}>
                        ₹{selectedOrder.finalAmount.toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  {/* Screenshot */}
                  <div className={styles.screenshotContainer}>
                    <img src={screenshotUrl} alt="Payment screenshot" className={styles.screenshot} />
                  </div>

                  {/* Items */}
                  <div className={styles.itemsList}>
                    <h4>Ordered Items:</h4>
                    <ul>
                      {selectedOrder.items.map((item, idx) => (
                        <li key={idx}>
                          {item.productName} x{item.quantity} @ ₹{item.pricePerItem} = ₹
                          {item.itemTotal.toLocaleString()}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Verification Form */}
                  <div className={styles.verificationForm}>
                    <label>Verification Remarks</label>
                    <textarea
                      value={verificationRemark}
                      onChange={(e) => setVerificationRemark(e.target.value)}
                      placeholder="Add remarks for verification (required)"
                      className={styles.textarea}
                      required
                    />

                    <div className={styles.formActions}>
                      <button
                        onClick={() => handleVerifyPayment('REJECTED')}
                        disabled={verifying}
                        className={styles.rejectBtn}
                      >
                        {verifying ? (
                          'Processing...'
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faCircleXmark} /> Reject Payment
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleVerifyPayment('VERIFIED')}
                        disabled={verifying}
                        className={styles.verifyBtn}
                      >
                        {verifying ? (
                          'Processing...'
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faCircleCheck} /> Verify Payment
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className={styles.error}>Failed to load screenshot</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
