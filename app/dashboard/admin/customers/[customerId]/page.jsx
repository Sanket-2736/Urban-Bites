'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from './customerDetail.module.css';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { customerId } = params;

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCustomerDetails();
  }, [customerId]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/customers/${customerId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch customer');
      }

      const data = await response.json();
      setCustomer(data.customer);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading customer details...</div>;
  }

  if (error) {
    return <div className={styles.error}>Error: {error}</div>;
  }

  if (!customer) {
    return <div className={styles.error}>Customer not found</div>;
  }

  const { stats = {}, orderHistory = [] } = customer;

  return (
    <div className={styles.customerDetail}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1>{customer.fullName}</h1>
          <p className={styles.joinDate}>Joined {new Date(customer.createdAt).toLocaleDateString()}</p>
        </div>
        <button className={styles.backBtn} onClick={() => router.back()}>
          ← Back
        </button>
      </div>

      <div className={styles.grid}>
        {/* Contact Information */}
        <div className={styles.section}>
          <h2>Contact Information</h2>
          <div className={styles.info}>
            <div className={styles.infoRow}>
              <span className={styles.label}>Email:</span>
              <span className={styles.value}>{customer.email}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Mobile:</span>
              <span className={styles.value}>{customer.mobileNumber}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Account Status:</span>
              <span
                className={styles.badge}
                style={{
                  backgroundColor: customer.isActive ? '#27ae60' : '#e74c3c',
                }}
              >
                {customer.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Statistics */}
        <div className={styles.section}>
          <h2>Customer Statistics</h2>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statLabel}>Total Orders</div>
              <div className={styles.statValue}>{stats.totalOrders || 0}</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statLabel}>Completed Orders</div>
              <div className={styles.statValue}>{stats.completedOrders || 0}</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statLabel}>Total Spent</div>
              <div className={styles.statValue}>₹{(stats.totalSpent || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Order History */}
      <div className={styles.section}>
        <h2>Order History</h2>
        {orderHistory.length === 0 ? (
          <p className={styles.noData}>No orders yet</p>
        ) : (
          <div className={styles.historyTable}>
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Amount</th>
                  <th>Payment Status</th>
                  <th>Order Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orderHistory.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <code>{order.orderId.substring(0, 15)}...</code>
                    </td>
                    <td>₹{order.finalAmount.toLocaleString()}</td>
                    <td>
                      <span
                        className={styles.badge}
                        style={{
                          backgroundColor: getPaymentStatusColor(order.paymentStatus),
                        }}
                      >
                        {formatStatus(order.paymentStatus)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={styles.badge}
                        style={{
                          backgroundColor: getOrderStatusColor(order.orderStatus),
                        }}
                      >
                        {formatStatus(order.orderStatus)}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function formatStatus(status) {
  return status
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}

function getOrderStatusColor(status) {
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
  };
  return colors[status] || '#95a5a6';
}

function getPaymentStatusColor(status) {
  const colors = {
    PENDING: '#f39c12',
    SUBMITTED: '#3498db',
    VERIFIED: '#27ae60',
    REJECTED: '#e74c3c',
  };
  return colors[status] || '#95a5a6';
}
