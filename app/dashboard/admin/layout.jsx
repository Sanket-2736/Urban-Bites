'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './admin.module.css';

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Fetch current user to verify admin access
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (!response.ok || data.user?.role !== 'ADMIN') {
          router.push('/login');
          return;
        }

        setUser(data.user);
      } catch (error) {
        console.error('Auth error:', error);
        router.push('/login');
      }
    };

    fetchUser();
  }, [router]);

  if (!user) {
    return <div>Loading...</div>;
  }

  const menuItems = [
    { label: 'Dashboard', href: '/dashboard/admin', icon: '📊' },
    { label: 'Orders', href: '/dashboard/admin/orders', icon: '📦' },
    { label: 'Payment Verification', href: '/dashboard/admin/payment-verification', icon: '💳' },
    { label: 'Customers', href: '/dashboard/admin/customers', icon: '👥' },
    { label: 'Menu Management', href: '/dashboard/admin/menu', icon: '🍔' },
    { label: 'Cafe Settings', href: '/dashboard/admin/settings', icon: '⚙️' },
    { label: 'Reports', href: '/dashboard/admin/reports', icon: '📈' },
  ];

  return (
    <div className={styles.adminContainer}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed}`}>
        <div className={styles.sidebarHeader}>
          <h2>Urban Bites</h2>
          <button
            className={styles.toggleBtn}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <nav className={styles.nav}>
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navItem}>
              <span className={styles.icon}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            onClick={async () => {
              await fetch('/api/auth/logout', { method: 'POST' });
              router.push('/login');
            }}
            className={styles.logoutBtn}
          >
            {sidebarOpen ? '🚪 Logout' : '🚪'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.mainContent}>
        <div className={styles.header}>
          <h1>Admin Dashboard</h1>
          <div className={styles.userInfo}>
            <span>{user.fullName}</span>
          </div>
        </div>

        <div className={styles.content}>
          {children}
        </div>
      </main>
    </div>
  );
}
