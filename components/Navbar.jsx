'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBagShopping,
  faUser,
  faRightToBracket,
  faRightFromBracket,
  faBars,
  faXmark,
  faChevronDown,
  faGaugeHigh,
  faReceipt,
  faShieldHalved,
  faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_INFO, CAFE_IMAGES } from '@/config/cafeConfig';
import { AUTH_UPDATED_EVENT, CART_UPDATED_EVENT, emitAuthUpdated, emitCartUpdated } from '@/lib/events';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  const checkAuthAndCart = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        const cartRes = await fetch('/api/cart', { cache: 'no-store' });
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          const count =
            cartData.cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
          setCartCount(count);
        }
      } else {
        setUser(null);
        setCartCount(0);
      }
    } catch (err) {
      console.error('Auth/cart check error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCartCount = useCallback(async () => {
    try {
      const response = await fetch('/api/cart', { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        const count =
          data.cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
        setCartCount(count);
      }
    } catch (err) {
      console.error('Cart fetch error:', err);
    }
  }, []);

  useEffect(() => {
    checkAuthAndCart();
  }, [checkAuthAndCart, pathname]);

  useEffect(() => {
    const handleAuth = () => checkAuthAndCart();
    const handleCart = () => fetchCartCount();
    const handleScroll = () => setScrolled(window.scrollY > 12);

    window.addEventListener(AUTH_UPDATED_EVENT, handleAuth);
    window.addEventListener(CART_UPDATED_EVENT, handleCart);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener(AUTH_UPDATED_EVENT, handleAuth);
      window.removeEventListener(CART_UPDATED_EVENT, handleCart);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [checkAuthAndCart, fetchCartCount]);

  // Close menus on outside click or navigation
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setShowUserMenu(false);
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setCartCount(0);
      setShowUserMenu(false);
      setMobileOpen(false);
      emitAuthUpdated();
      emitCartUpdated();
      router.push('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[76px] transition-all duration-300 ${
        scrolled
          ? 'bg-[#120E0C]/92 backdrop-blur-xl border-b border-[#3A2E26] shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-[#120E0C]/75 backdrop-blur-md border-b border-[#3A2E26]/60'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 group shrink-0"
          aria-label={CAFE_INFO.name}
        >
          <div className="h-11 w-11 rounded-lg overflow-hidden border border-[#3A2E26] bg-[#1C1613] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:border-[#D99B52] group-hover:shadow-[0_0_16px_rgba(217,155,82,0.28)]">
            <img
              src={CAFE_IMAGES.logo}
              alt="Urban Bites Café Logo"
              className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#F5EFE6] group-hover:text-[#E8B77A] transition-colors">
              {CAFE_INFO.name}
            </span>
            <span className="hidden sm:block font-mono text-[10px] tracking-[0.14em] uppercase text-[#D99B52]">
              {CAFE_INFO.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-sm font-medium tracking-wide transition-colors duration-200 rounded-lg ${
                  active
                    ? 'text-[#D99B52]'
                    : 'text-[#C8B9A6] hover:text-[#F5EFE6]'
                }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute left-3 right-3 bottom-1 h-[2px] rounded-full bg-gradient-to-r from-[#D99B52] to-[#E8B77A]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {loading ? (
            <div className="h-9 w-28 rounded-lg bg-[#1C1613] border border-[#3A2E26] animate-pulse" />
          ) : user ? (
            <>
              {/* Always-visible Cart Button when Logged In */}
              <Link
                href="/cart"
                className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1C1613] border border-[#3A2E26] text-[#F5EFE6] text-sm font-medium hover:border-[#D99B52] hover:text-[#D99B52] hover:shadow-[0_0_16px_rgba(217,155,82,0.18)] transition-all duration-200"
                aria-label={`Shopping cart with ${cartCount} items`}
              >
                <FontAwesomeIcon icon={faBagShopping} className="w-4 h-4 text-[#D99B52]" />
                <span className="hidden sm:inline">Cart</span>
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                    className={`min-w-[20px] h-5 px-1.5 rounded-full font-mono text-[11px] font-bold flex items-center justify-center tabular-nums ${
                      cartCount > 0
                        ? 'bg-[#D99B52] text-[#120E0C]'
                        : 'bg-[#2A211C] text-[#C8B9A6]'
                    }`}
                  >
                    {cartCount}
                  </motion.span>
                </AnimatePresence>
              </Link>

              {/* User Menu Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setShowUserMenu((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1C1613] border border-[#3A2E26] text-[#F5EFE6] text-sm font-medium hover:border-[#D99B52] transition-all duration-200"
                  aria-expanded={showUserMenu}
                  aria-haspopup="menu"
                >
                  <span className="w-6 h-6 rounded-full bg-[#D99B52]/15 border border-[#D99B52]/40 flex items-center justify-center text-[#D99B52]">
                    <FontAwesomeIcon icon={faUser} className="w-3 h-3" />
                  </span>
                  <span className="hidden lg:inline max-w-[120px] truncate">
                    {user.fullName || user.email}
                  </span>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`w-3 h-3 text-[#9D8B7E] transition-transform duration-200 ${
                      showUserMenu ? 'rotate-180 text-[#D99B52]' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      role="menu"
                      className="absolute right-0 mt-2 w-56 rounded-xl bg-[#1C1613]/95 backdrop-blur-xl border border-[#3A2E26] shadow-[0_18px_40px_rgba(0,0,0,0.65)] overflow-hidden py-1.5 z-50"
                    >
                      <div className="px-4 py-2.5 border-b border-[#3A2E26]">
                        <p className="text-sm font-semibold text-[#F5EFE6] truncate">
                          {user.fullName || 'Guest'}
                        </p>
                        <p className="text-xs text-[#9D8B7E] truncate">{user.email}</p>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/dashboard/customer"
                          role="menuitem"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#C8B9A6] hover:bg-[#261E1A] hover:text-[#D99B52] transition-colors"
                        >
                          <FontAwesomeIcon icon={faGaugeHigh} className="w-4 h-4 text-[#D99B52]/80" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          href="/orders"
                          role="menuitem"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#C8B9A6] hover:bg-[#261E1A] hover:text-[#D99B52] transition-colors"
                        >
                          <FontAwesomeIcon icon={faReceipt} className="w-4 h-4 text-[#D99B52]/80" />
                          <span>My Orders</span>
                        </Link>
                        {isAdmin && (
                          <Link
                            href="/dashboard/admin"
                            role="menuitem"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#E8B77A] hover:bg-[#261E1A] hover:text-[#D99B52] transition-colors"
                          >
                            <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4 text-[#D99B52]" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-[#3A2E26] pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          role="menuitem"
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#E89B9B] hover:bg-[#2C1A18] hover:text-[#FFB4B4] transition-colors text-left"
                        >
                          <FontAwesomeIcon icon={faRightFromBracket} className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D99B52]/70 text-[#D99B52] text-sm font-medium hover:bg-[#D99B52]/10 hover:border-[#D99B52] transition-all duration-200"
              >
                <FontAwesomeIcon icon={faRightToBracket} className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D99B52] text-[#120E0C] text-sm font-semibold hover:bg-[#E8B77A] hover:shadow-[0_0_20px_rgba(217,155,82,0.35)] transition-all duration-200"
              >
                <FontAwesomeIcon icon={faUserPlus} className="w-3.5 h-3.5" />
                <span>Register</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#1C1613] border border-[#3A2E26] text-[#F5EFE6] hover:border-[#D99B52] hover:text-[#D99B52] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <FontAwesomeIcon icon={mobileOpen ? faXmark : faBars} className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden bg-[#120E0C]/98 backdrop-blur-xl border-b border-[#3A2E26] shadow-2xl"
          >
            <div className="px-4 py-5 space-y-2">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname?.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`block px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                      active
                        ? 'bg-[#D99B52]/15 text-[#D99B52] border border-[#D99B52]/30'
                        : 'text-[#C8B9A6] hover:bg-[#1C1613] hover:text-[#F5EFE6]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {!user && !loading && (
                <div className="pt-3 mt-3 border-t border-[#3A2E26] grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D99B52]/70 text-[#D99B52] text-sm font-medium"
                  >
                    <FontAwesomeIcon icon={faRightToBracket} className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#D99B52] text-[#120E0C] text-sm font-semibold"
                  >
                    <FontAwesomeIcon icon={faUserPlus} className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
