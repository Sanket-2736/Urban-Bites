'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './orders.module.css';

export default function OrdersManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    orderStatus: '',
    paymentStatus: '',
    search: '',
    dateFrom: '',
    dateTo: '',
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

      if (filters.orderStatus) params.append('orderStatus', filters.orderStatus);
      if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
      if (filters.search) params.append('search', filters.search);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.append('dateTo', filters.dateTo);

      const response = await fetch(`/api/admin/orders?${params}`);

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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
    setPage(1); // Reset to first page on filter change
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const getStatusColor = (status) => {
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
  };

  return (
    <div className={styles.ordersPage}>
      {/* Filters */}
      <div className={styles.filterSection}>
        <h2>Orders</h2>

        <form onSubmit={handleSearch} className={styles.filterForm}>
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search by Order ID, Customer Name or Mobile"
            className={styles.searchInput}
          />

          <select
            name="orderStatus"
            value={filters.orderStatus}
            onChange={handleFilterChange}
            className={styles.select}
          >
            <option value="">All Order Statuses</option>
            <option value="PAYMENT_PENDING">Payment Pending</option>
            <option value="PAYMENT_SUBMITTED">Payment Submitted</option>
            <option value="PAYMENT_VERIFIED">Payment Verified</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PREPARING">Preparing</option>
            <option value="READY">Ready</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            name="paymentStatus"
            value={filters.paymentStatus}
            onChange={handleFilterChange}
            className={styles.select}
          >
            <option value="">All Payment Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <input
            type="date"
            name="dateFrom"
            value={filters.dateFrom}
            onChange={handleFilterChange}
            className={styles.dateInput}
          />

          <input
            type="date"
            name="dateTo"
            value={filters.dateTo}
            onChange={handleFilterChange}
            className={styles.dateInput}
          />

          <button type="submit" className={styles.filterBtn}>
            Search
          </button>
        </form>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className={styles.loading}>Loading orders...</div>
      ) : error ? (
        <div className={styles.error}>Error: {error}</div>
      ) : orders.length === 0 ? (
        <div className={styles.noData}>No orders found</div>
      ) : (
        <>
          <div className={styles.tableContainer}>
            <table className={styles.ordersTable}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Amount</th>
                  <th>Order Status</th>
                  <th>Payment Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <code>{order.orderId.substring(0, 15)}...</code>
                    </td>
                    <td>{order.customerName}</td>
                    <td>{order.customerMobile}</td>
                    <td>₹{order.finalAmount}</td>
                    <td>
                      <span
                        className={styles.badge}
                        style={{ backgroundColor: getStatusColor(order.orderStatus) }}
                      >
                        {formatStatus(order.orderStatus)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={styles.badge}
                        style={{ backgroundColor: getStatusColor(order.paymentStatus) }}
                      >
                        {formatStatus(order.paymentStatus)}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link
                        href={`/dashboard/admin/orders/${order._id}`}
                        className={styles.viewBtn}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
    </div>
  );
}

function formatStatus(status) {
  return status
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}
