'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartColumn,
  faBox,
  faCreditCard,
  faUsers,
  faUtensils,
  faGear,
  faChartLine,
  faBars,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';
import styles from './admin.module.css';

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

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
    { label: 'Dashboard', href: '/dashboard/admin', icon: faChartColumn },
    { label: 'Orders', href: '/dashboard/admin/orders', icon: faBox },
    { label: 'Payment Verification', href: '/dashboard/admin/payment-verification', icon: faCreditCard },
    { label: 'Customers', href: '/dashboard/admin/customers', icon: faUsers },
    { label: 'Menu Management', href: '/dashboard/admin/menu', icon: faUtensils },
    { label: 'Cafe Settings', href: '/dashboard/admin/settings', icon: faGear },
    { label: 'Reports', href: '/dashboard/admin/reports', icon: faChartLine },
  ];

  return (
    <div className={`${styles.adminContainer} admin-shell`}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed}`}>
        <div className={styles.sidebarHeader}>
          <h2>Urban Bites</h2>
          <button
            className={styles.toggleBtn}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>
        </div>

        <nav className={styles.nav}>
          {menuItems.map((item) => {
            const isActive =
              item.href === '/dashboard/admin'
                ? pathname === '/dashboard/admin'
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.activeNavItem : ''}`}
              >
                <span className={styles.icon}>
                  <FontAwesomeIcon icon={item.icon} />
                </span>
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            onClick={async () => {
              await fetch('/api/auth/logout', { method: 'POST' });
              router.push('/login');
            }}
            className={styles.logoutBtn}
          >
            <FontAwesomeIcon icon={faRightFromBracket} />
            {sidebarOpen && <span style={{ marginLeft: '8px' }}>Logout</span>}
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
