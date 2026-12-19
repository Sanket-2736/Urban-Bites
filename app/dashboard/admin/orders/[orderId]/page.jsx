'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from './orderDetail.module.css';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { orderId } = params;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const [screenshotError, setScreenshotError] = useState('');
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [whatsappMessage, setWhatsappMessage] = useState('');

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  useEffect(() => {
    // Fetch screenshot if payment has been submitted
    if (order?.paymentScreenshot?.cloudinaryPublicId) {
      fetchScreenshot();
    }
  }, [order?.paymentScreenshot?.cloudinaryPublicId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/orders/${orderId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch order');
      }

      const data = await response.json();
      setOrder(data.order);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchScreenshot = async () => {
    if (!order?._id) return;
    try {
      setScreenshotLoading(true);
      setScreenshotError('');
      console.log('Fetching screenshot for order:', order._id);
      
      const response = await fetch(`/api/admin/payment-screenshots/${order._id}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('Screenshot response:', data);
      
      setScreenshotUrl(data.signedUrl);
    } catch (err) {
      console.error('Screenshot fetch error:', err);
      setScreenshotError(err.message);
    } finally {
      setScreenshotLoading(false);
    }
  };

  const handleStatusChange = async (e) => {
    e.preventDefault();
    if (!newStatus) {
      alert('Please select a new status');
      return;
    }

    try {
      setUpdating(true);
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus: newStatus, remarks }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update order');
      }

      const data = await response.json();
      setOrder(data.order);
      setShowStatusModal(false);
      setNewStatus('');
      setRemarks('');

      // Generate WhatsApp message if status is PAYMENT_VERIFIED
      if (newStatus === 'PAYMENT_VERIFIED' && order?.customerMobile) {
        generateWhatsAppMessage(data.order);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const generateWhatsAppMessage = (updatedOrder) => {
    const items = updatedOrder.items.map(item => 
      `${item.productName} (${item.quantity}x)`
    ).join('\n• ');

    let mainMessage = '';
    if (updatedOrder.orderType === 'DINE_IN') {
      mainMessage = `Please be present at table ${updatedOrder.tableNumber} ASAP. Your order is ready! 🍽️`;
    } else if (updatedOrder.orderType === 'TAKEAWAY') {
      mainMessage = `Please be present within 20 minutes to pick up your parcel. Your order is being prepared! 📦`;
    }

    const message = `Hi ${updatedOrder.customerName},\n\nYour payment has been verified! ✅\n\nOrder Details:\n• ${items}\n\nAmount: ₹${updatedOrder.finalAmount}\n\n${mainMessage}\n\nThank you for ordering with Urban Bites! 🍽️`;
    
    setWhatsappMessage(message);
    setShowWhatsAppModal(true);
  };

  const sendWhatsApp = () => {
    if (!order?.customerMobile) {
      alert('No mobile number available');
      return;
    }

    const phoneNumber = order.customerMobile.replace(/\D/g, '');
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappUrl = `https://wa.me/91${phoneNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    setShowWhatsAppModal(false);
  };

  const getValidTransitions = (currentStatus) => {
    const transitions = {
      PAYMENT_PENDING: ['CANCELLED'],
      PAYMENT_SUBMITTED: ['PAYMENT_VERIFIED', 'REJECTED'],
      PAYMENT_VERIFIED: ['CONFIRMED', 'REJECTED'],
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      REJECTED: [],
      CANCELLED: [],
    };
    return transitions[currentStatus] || [];
  };

  if (loading) {
    return <div className={styles.loading}>Loading order details...</div>;
  }

  if (error) {
    return <div className={styles.error}>Error: {error}</div>;
  }

  if (!order) {
    return <div className={styles.error}>Order not found</div>;
  }

  const validTransitions = getValidTransitions(order.orderStatus);

  return (
    <div className={styles.orderDetail}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1>Order {order.orderId}</h1>
          <p className={styles.orderDate}>{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <button className={styles.backBtn} onClick={() => router.back()}>
          ← Back
        </button>
      </div>

      <div className={styles.grid}>
        {/* Customer Info */}
        <div className={styles.section}>
          <h2>Customer Information</h2>
          <div className={styles.info}>
            <div className={styles.infoRow}>
              <span className={styles.label}>Name:</span>
              <span className={styles.value}>{order.customerName}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Mobile:</span>
              <span className={styles.value}>{order.customerMobile}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Email:</span>
              <span className={styles.value}>{order.customerEmail}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Order Type:</span>
              <span className={styles.value}>{order.orderType}</span>
            </div>
            {order.tableNumber && (
              <div className={styles.infoRow}>
                <span className={styles.label}>Table:</span>
                <span className={styles.value}>{order.tableNumber}</span>
              </div>
            )}
          </div>
        </div>

        {/* Order Status */}
        <div className={styles.section}>
          <h2>Status Information</h2>
          <div className={styles.statusInfo}>
            <div className={styles.statusRow}>
              <span className={styles.label}>Order Status:</span>
              <span className={styles.statusBadge} style={{ backgroundColor: getStatusColor(order.orderStatus) }}>
                {formatStatus(order.orderStatus)}
              </span>
            </div>
            <div className={styles.statusRow}>
              <span className={styles.label}>Payment Status:</span>
              <span className={styles.statusBadge} style={{ backgroundColor: getStatusColor(order.paymentStatus) }}>
                {formatStatus(order.paymentStatus)}
              </span>
            </div>

            {validTransitions.length > 0 && (
              <button
                onClick={() => setShowStatusModal(true)}
                className={styles.changeStatusBtn}
              >
                Change Status
              </button>
            )}
          </div>
        </div>

        {/* Amount */}
        <div className={styles.section}>
          <h2>Amount</h2>
          <div className={styles.amountInfo}>
            <div className={styles.amountRow}>
              <span>Subtotal:</span>
              <span>₹{order.subtotal.toLocaleString()}</span>
            </div>
            <div className={styles.amountRow}>
              <span>Total:</span>
              <span className={styles.totalAmount}>₹{order.finalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className={styles.section}>
        <h2>Order Items</h2>
        <div className={styles.itemsTable}>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.productName}</td>
                  <td>{item.selectedVariant?.name || '-'}</td>
                  <td>₹{item.pricePerItem}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.itemTotal.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Special Instructions */}
      {order.specialInstructions && (
        <div className={styles.section}>
          <h2>Special Instructions</h2>
          <p className={styles.instructions}>{order.specialInstructions}</p>
        </div>
      )}

      {/* Payment Verification */}
      {order.paymentScreenshot && (
        <div className={styles.section}>
          <h2>Payment Verification</h2>
          <div className={styles.paymentInfo}>
            <div className={styles.infoRow}>
              <span className={styles.label}>Screenshot Uploaded:</span>
              <span className={styles.value}>
                {new Date(order.paymentScreenshot.uploadedAt).toLocaleString()}
              </span>
            </div>

            {/* Screenshot Image Display */}
            {screenshotLoading ? (
              <div className={styles.screenshotLoading}>Loading screenshot...</div>
            ) : screenshotError ? (
              <div className={styles.screenshotError}>
                Error loading screenshot: {screenshotError}
              </div>
            ) : screenshotUrl ? (
              <div className={styles.screenshotContainer}>
                <img 
                  src={screenshotUrl} 
                  alt="Payment Screenshot" 
                  className={styles.screenshot}
                  onError={() => setScreenshotError('Failed to load image')}
                />
              </div>
            ) : (
              <div className={styles.screenshotLoading}>No screenshot available</div>
            )}

            {order.paymentVerification && (
              <>
                <div className={styles.infoRow}>
                  <span className={styles.label}>Verification Status:</span>
                  <span className={styles.statusBadge} style={{ backgroundColor: getStatusColor(order.paymentVerification.verificationStatus) }}>
                    {order.paymentVerification.verificationStatus}
                  </span>
                </div>
                {order.paymentVerification.remarks && (
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Remarks:</span>
                    <span className={styles.value}>{order.paymentVerification.remarks}</span>
                  </div>
                )}
                <div className={styles.infoRow}>
                  <span className={styles.label}>Verified By:</span>
                  <span className={styles.value}>
                    {order.paymentVerification.verifiedBy?.fullName || 'Admin'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Status History */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className={styles.section}>
          <h2>Status History</h2>
          <div className={styles.timeline}>
            {order.statusHistory.map((entry, idx) => (
              <div key={idx} className={styles.timelineEntry}>
                <div className={styles.timelineMarker}>●</div>
                <div className={styles.timelineContent}>
                  <div className={styles.timelineHeader}>
                    {formatStatus(entry.previousStatus)} → {formatStatus(entry.newStatus)}
                  </div>
                  <div className={styles.timelineTime}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                  {entry.remarks && (
                    <div className={styles.timelineRemarks}>{entry.remarks}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Change Order Status</h3>
            <form onSubmit={handleStatusChange}>
              <div className={styles.formGroup}>
                <label>New Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className={styles.select}
                  required
                >
                  <option value="">-- Select Status --</option>
                  {validTransitions.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Remarks (Optional)</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className={styles.textarea}
                  placeholder="Add any remarks..."
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn} disabled={updating}>
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Modal */}
      {showWhatsAppModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent} style={{ maxWidth: '500px' }}>
            <h3>Send WhatsApp Message</h3>
            <div className={styles.whatsappPreview}>
              <div className={styles.whatsappMessage}>
                {whatsappMessage}
              </div>
            </div>
            <div className={styles.whatsappInfo}>
              <p><strong>To:</strong> {order?.customerName}</p>
              <p><strong>Number:</strong> +91{order?.customerMobile}</p>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                onClick={() => setShowWhatsAppModal(false)}
                className={styles.cancelBtn}
              >
                Skip
              </button>
              <button
                type="button"
                onClick={sendWhatsApp}
                className={styles.whatsappBtn}
              >
                📱 Send on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatStatus(status) {
  return status
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}

function getStatusColor(status) {
  const colors = {
    PAYMENT_PENDING: '#f39c12',
    PAYMENT_SUBMITTED: '#3498db',
    PAYMENT_VERIFIED: '#2ecc71',
    CONFIRMED: '#9b59b6',
    PREPARING: '#e67e22',
    READY: '#16a085',
    COMPLETED: '#27ae60',
    REJECTED: '#e74c3c',
    CANCELLED: '#95a5a6',
    VERIFIED: '#2ecc71',
  };
  return colors[status] || '#95a5a6';
}
