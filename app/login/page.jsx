'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faShieldHalved,
  faEnvelope,
  faLock,
  faRightToBracket,
  faSpinner,
  faTriangleExclamation,
  faCircleExclamation,
  faCircleInfo,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_INFO, CAFE_IMAGES } from '@/config/cafeConfig';
import { emitAuthUpdated } from '@/lib/events';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginMode, setLoginMode] = useState('customer'); // 'customer' or 'admin'

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleAdminLogin = () => {
    setLoginMode('admin');
    setFormData({
      email: process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@urbanbites.com',
      password: '',
    });
    setError('');
  };

  const handleCustomerLogin = () => {
    setLoginMode('customer');
    setFormData({
      email: '',
      password: '',
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }

      emitAuthUpdated();

      if (data.user.role === 'ADMIN') {
        router.push('/dashboard/admin');
      } else {
        router.push('/menu');
      }
    } catch {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-[#120E0C] pt-28 pb-16 px-4 overflow-hidden">
      <img
        src={CAFE_IMAGES.doorway}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20 blur-[2px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#120E0C]/85 via-[#120E0C]/80 to-[#120E0C]"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md glass-panel rounded-2xl p-7 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
      >
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="h-14 w-14 mx-auto rounded-xl overflow-hidden border border-[#3A2E26] bg-[#1C1613] flex items-center justify-center mb-3">
            <img
              src={CAFE_IMAGES.logo}
              alt={CAFE_INFO.name}
              className="h-12 w-auto object-contain"
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D99B52]">
            {CAFE_INFO.tagline}
          </p>
        </div>

        {/* Login Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#120E0C] border border-[#3A2E26] mb-6">
          <button
            type="button"
            onClick={handleCustomerLogin}
            className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
              loginMode === 'customer'
                ? 'bg-[#D99B52] text-[#120E0C] font-semibold'
                : 'text-[#C8B9A6] hover:text-[#F5EFE6]'
            }`}
          >
            <FontAwesomeIcon icon={faUser} className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>
          <button
            type="button"
            onClick={handleAdminLogin}
            className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
              loginMode === 'admin'
                ? 'bg-[#D99B52] text-[#120E0C] font-semibold'
                : 'text-[#C8B9A6] hover:text-[#F5EFE6]'
            }`}
          >
            <FontAwesomeIcon icon={faShieldHalved} className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>

        <h1 className="font-display text-3xl font-bold text-[#F5EFE6] mb-5 text-center">
          {loginMode === 'admin' ? 'Admin Access' : 'Welcome Back'}
        </h1>

        {loginMode === 'admin' && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#120E0C]/80 border border-[#D99B52]/35 text-xs text-[#C8B9A6] space-y-1">
            <p className="font-semibold text-[#E8B77A] inline-flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCircleInfo} className="w-3.5 h-3.5 text-[#D99B52]" />
              Demo Credentials
            </p>
            <p className="font-mono">Email: admin@urbanbites.com</p>
            <p className="font-mono">Password: admin123</p>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
              Email
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="w-4 h-4 text-[#9D8B7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                readOnly={loginMode === 'admin'}
                placeholder={loginMode === 'admin' ? 'admin@urbanbites.com' : 'you@example.com'}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors read-only:opacity-80"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
              Password
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="w-4 h-4 text-[#9D8B7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder={loginMode === 'admin' ? 'admin123' : 'Enter your password'}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
              />
            </div>
          </div>

          {loginMode === 'admin' && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#2A2012] border border-[#D99B52]/35 text-xs text-[#E8B77A]">
              <FontAwesomeIcon icon={faTriangleExclamation} className="w-3.5 h-3.5 text-[#D99B52] mt-0.5 shrink-0" />
              <span>
                <strong>Note:</strong> For demo/admin access only. Change credentials in production.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] hover:shadow-[0_0_24px_rgba(217,155,82,0.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <FontAwesomeIcon
              icon={loading ? faSpinner : faRightToBracket}
              spin={loading}
              className="w-4 h-4"
            />
            <span>{loading ? 'Logging in...' : loginMode === 'admin' ? 'Admin Login' : 'Login'}</span>
          </button>
        </form>

        {loginMode === 'customer' ? (
          <p className="mt-6 text-center text-sm text-[#9D8B7E]">
            Don&rsquo;t have an account?{' '}
            <Link
              href="/register"
              className="text-[#D99B52] hover:text-[#E8B77A] font-medium transition-colors"
            >
              Register here
            </Link>
          </p>
        ) : (
          <p className="mt-6 text-center text-sm text-[#9D8B7E]">
            Need customer login?{' '}
            <button
              type="button"
              onClick={handleCustomerLogin}
              className="text-[#D99B52] hover:text-[#E8B77A] font-medium transition-colors"
            >
              Switch to customer
            </button>
          </p>
        )}
      </motion.div>
    </main>
  );
}
