'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faEnvelope,
  faPhone,
  faLock,
  faUserPlus,
  faSpinner,
  faCircleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_INFO, CAFE_IMAGES } from '@/config/cafeConfig';
import { emitAuthUpdated } from '@/lib/events';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      emitAuthUpdated();
      router.push('/dashboard/customer');
    } catch {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-[#120E0C] pt-28 pb-16 px-4 overflow-hidden">
      <img
        src={CAFE_IMAGES.booth}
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
        <div className="text-center mb-6">
          <div className="h-14 w-14 mx-auto rounded-xl overflow-hidden border border-[#3A2E26] bg-[#1C1613] flex items-center justify-center mb-3">
            <img
              src={CAFE_IMAGES.logo}
              alt={CAFE_INFO.name}
              className="h-12 w-auto object-contain"
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D99B52] mb-2">
            {CAFE_INFO.tagline}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#F5EFE6]">
            Create Account
          </h1>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faUser}
                className="w-4 h-4 text-[#9D8B7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                placeholder="John Doe"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
              />
            </div>
          </div>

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
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
              Mobile Number
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faPhone}
                className="w-4 h-4 text-[#9D8B7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="tel"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                required
                placeholder="9876543210"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm font-mono focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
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
                placeholder="Create a password"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
              />
            </div>
            <p className="text-[11px] text-[#9D8B7E] mt-1.5">
              Min 6 chars, 1 uppercase, 1 lowercase, 1 number
            </p>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="w-4 h-4 text-[#9D8B7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Repeat your password"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120E0C]/85 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] hover:shadow-[0_0_24px_rgba(217,155,82,0.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <FontAwesomeIcon
              icon={loading ? faSpinner : faUserPlus}
              spin={loading}
              className="w-4 h-4"
            />
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#9D8B7E]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-[#D99B52] hover:text-[#E8B77A] font-medium transition-colors"
          >
            Login here
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
