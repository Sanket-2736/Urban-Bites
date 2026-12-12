'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './customers.module.css';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, [page, search]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);

      if (search) params.append('search', search);

      const response = await fetch(`/api/admin/customers?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const data = await response.json();
      setCustomers(data.customers);
      setTotalPages(data.pagination.pages);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  return (
    <div className={styles.customersPage}>
      {/* Search */}
      <div className={styles.searchSection}>
        <h2>Customers</h2>

        <form onSubmit={handleSearch} className={styles.searchForm}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or mobile number"
            className={styles.searchInput}
          />
          <button type="submit" className={styles.searchBtn}>
            Search
          </button>
        </form>
      </div>

      {/* Customers Table */}
      {loading ? (
        <div className={styles.loading}>Loading customers...</div>
      ) : error ? (
        <div className={styles.error}>Error: {error}</div>
      ) : customers.length === 0 ? (
        <div className={styles.noData}>No customers found</div>
      ) : (
        <>
          <div className={styles.tableContainer}>
            <table className={styles.customersTable}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.fullName}</td>
                    <td>{customer.email}</td>
                    <td>{customer.mobileNumber}</td>
                    <td className={styles.center}>
                      {customer.orderStats?.totalOrders || 0}
                    </td>
                    <td className={styles.center}>
                      ₹{(customer.orderStats?.totalSpent || 0).toLocaleString()}
                    </td>
                    <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link
                        href={`/dashboard/admin/customers/${customer._id}`}
                        className={styles.viewBtn}
                      >
                        View Details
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
