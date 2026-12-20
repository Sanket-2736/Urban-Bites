'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faUser,
  faEnvelope,
  faPhone,
  faShieldHalved,
  faUtensils,
  faBagShopping,
  faReceipt,
  faRightFromBracket,
  faCircleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_INFO } from '@/config/cafeConfig';
import { emitAuthUpdated } from '@/lib/events';

export default function CustomerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/auth/me', { cache: 'no-store' });

      if (!response.ok) {
        router.push('/login');
        return;
      }

      const data = await response.json();

      if (data.user.role !== 'CUSTOMER') {
        router.push('/dashboard/admin');
        return;
      }

      setUser(data.user);
      setLoading(false);
    } catch {
      setError('Failed to fetch user data');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      emitAuthUpdated();
      router.push('/');
    } catch {
      setError('Logout failed');
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#120E0C] pt-24">
        <div className="text-center space-y-3">
          <FontAwesomeIcon icon={faSpinner} spin className="w-8 h-8 text-[#D99B52]" />
          <p className="text-sm text-[#C8B9A6]">Loading dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#120E0C] pt-24 px-4">
        <div className="rounded-2xl bg-[#1C1613] border border-[#3A2E26] p-8 text-center space-y-4">
          <FontAwesomeIcon icon={faCircleExclamation} className="w-8 h-8 text-red-400" />
          <p className="text-red-200">{error}</p>
          <Link href="/" className="text-[#D99B52] hover:text-[#E8B77A] font-medium">
            Back to home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="pb-6 mb-8 border-b border-[#3A2E26] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow mb-2">{CAFE_INFO.tagline}</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5EFE6]">
              Welcome, {user?.fullName}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/40 bg-[#2C1717]/60 text-red-300 hover:bg-[#2C1717] text-sm font-medium transition-colors self-start sm:self-auto"
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">Profile</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faUser} className="w-4 h-4 text-[#D99B52] mt-1" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                    Full Name
                  </p>
                  <p className="text-[#F5EFE6] font-medium">{user?.fullName}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faEnvelope} className="w-4 h-4 text-[#D99B52] mt-1" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                    Email
                  </p>
                  <p className="text-[#F5EFE6] font-medium break-all">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faPhone} className="w-4 h-4 text-[#D99B52] mt-1" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                    Mobile Number
                  </p>
                  <p className="text-[#F5EFE6] font-mono">{user?.mobileNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4 text-[#D99B52] mt-1" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9D8B7E]">
                    Role
                  </p>
                  <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded bg-[#D99B52]/15 border border-[#D99B52]/30 font-mono text-xs text-[#E8B77A]">
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                href="/menu"
                className="flex items-center justify-center gap-2.5 w-full bg-[#D99B52] text-[#120E0C] py-3 rounded-xl hover:bg-[#E8B77A] font-semibold text-sm transition-colors"
              >
                <FontAwesomeIcon icon={faUtensils} className="w-4 h-4" />
                <span>Browse Menu</span>
              </Link>
              <Link
                href="/cart"
                className="flex items-center justify-center gap-2.5 w-full bg-[#1C1613] border border-[#3A2E26] text-[#F5EFE6] py-3 rounded-xl hover:border-[#D99B52] hover:text-[#D99B52] font-medium text-sm transition-colors"
              >
                <FontAwesomeIcon icon={faBagShopping} className="w-4 h-4 text-[#D99B52]" />
                <span>View Cart</span>
              </Link>
              <Link
                href="/orders"
                className="flex items-center justify-center gap-2.5 w-full bg-[#1C1613] border border-[#3A2E26] text-[#F5EFE6] py-3 rounded-xl hover:border-[#D99B52] hover:text-[#D99B52] font-medium text-sm transition-colors"
              >
                <FontAwesomeIcon icon={faReceipt} className="w-4 h-4 text-[#D99B52]" />
                <span>Order History</span>
              </Link>
            </div>
          </div>

          {/* Statistics */}
          <div className="glass-panel rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">Statistics</h2>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#120E0C]/70 border border-[#3A2E26]">
                <p className="font-mono text-xs uppercase tracking-wider text-[#9D8B7E]">
                  Total Orders
                </p>
                <p className="font-mono tabular-nums text-3xl font-bold text-[#D99B52] mt-1">
                  0
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#120E0C]/70 border border-[#3A2E26]">
                <p className="font-mono text-xs uppercase tracking-wider text-[#9D8B7E]">
                  Total Spent
                </p>
                <p className="font-mono tabular-nums text-3xl font-bold text-[#D99B52] mt-1">
                  ₹0
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
