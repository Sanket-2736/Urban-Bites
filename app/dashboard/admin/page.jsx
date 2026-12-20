'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartColumn,
  faCalendarDay,
  faCreditCard,
  faCircleCheck,
  faIndianRupeeSign,
} from '@fortawesome/free-solid-svg-icons';
import styles from './dashboard.module.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    from: '',
    to: '',
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async (dateFrom, dateTo) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (dateFrom) params.append('dateFrom', dateFrom);
      if (dateTo) params.append('dateTo', dateTo);

      const response = await fetch(`/api/admin/dashboard/stats?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }

      const data = await response.json();
      setStats(data.stats);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilter = (e) => {
    e.preventDefault();
    fetchStats(dateRange.from, dateRange.to);
  };

  const handleReset = () => {
    setDateRange({ from: '', to: '' });
    fetchStats();
  };

  if (loading) {
    return <div className={styles.loading}>Loading dashboard...</div>;
  }

  if (error) {
    return <div className={styles.error}>Error: {error}</div>;
  }

  if (!stats) {
    return <div className={styles.error}>No data available</div>;
  }

  return (
    <div className={styles.dashboard}>
      {/* Date Filter */}
      <div className={styles.filterSection}>
        <form onSubmit={handleDateFilter} className={styles.filterForm}>
          <input
            type="date"
            value={dateRange.from}
            onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
            placeholder="From date"
          />
          <input
            type="date"
            value={dateRange.to}
            onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
            placeholder="To date"
          />
          <button type="submit">Filter</button>
          <button type="button" onClick={handleReset} className={styles.resetBtn}>
            Reset
          </button>
        </form>
      </div>

      {/* Key Statistics Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}><FontAwesomeIcon icon={faChartColumn} /></div>
          <div className={styles.statContent}>
            <div className={styles.statLabel}>Total Orders</div>
            <div className={styles.statValue}>{stats.totals.allOrders}</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}><FontAwesomeIcon icon={faCalendarDay} /></div>
          <div className={styles.statContent}>
            <div className={styles.statLabel}>Today's Orders</div>
            <div className={styles.statValue}>{stats.totals.todayOrders}</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}><FontAwesomeIcon icon={faCreditCard} /></div>
          <div className={styles.statContent}>
            <div className={styles.statLabel}>Pending Verification</div>
            <div className={styles.statValue}>{stats.totals.pendingPaymentVerification}</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}><FontAwesomeIcon icon={faCircleCheck} /></div>
          <div className={styles.statContent}>
            <div className={styles.statLabel}>Completed Orders</div>
            <div className={styles.statValue}>{stats.totals.completedOrders}</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}><FontAwesomeIcon icon={faIndianRupeeSign} /></div>
          <div className={styles.statContent}>
            <div className={styles.statLabel}>Total Revenue</div>
            <div className={styles.statValue}>₹{stats.totals.revenue.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Order Status Breakdown */}
      <div className={styles.section}>
        <h2>Order Status Breakdown</h2>
        <div className={styles.statusGrid}>
          {Object.entries(stats.orderStatusBreakdown).map(([status, count]) => (
            <div key={status} className={styles.statusItem}>
              <div className={styles.statusLabel}>{formatStatus(status)}</div>
              <div className={styles.statusCount}>{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Best Selling Items */}
      <div className={styles.section}>
        <h2>Best Selling Items</h2>
        {stats.bestSellingItems.length > 0 ? (
          <div className={styles.itemsTable}>
            <table>
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Quantity Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.bestSellingItems.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item._id}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No sales data available</p>
        )}
      </div>

      {/* Payment Status Summary */}
      <div className={styles.section}>
        <h2>Payment Status Summary</h2>
        <div className={styles.paymentSummary}>
          {Object.entries(stats.byPaymentStatus).map(([status, count]) => (
            <div key={status} className={styles.paymentItem}>
              <div className={styles.paymentLabel}>{status}</div>
              <div className={styles.paymentCount}>{count}</div>
            </div>
          ))}
        </div>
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
