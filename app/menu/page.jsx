'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faUtensils,
  faMugHot,
  faBreadSlice,
  faCookieBite,
  faIceCream,
  faLeaf,
  faEye,
  faPlus,
  faMinus,
  faBagShopping,
  faSpinner,
  faXmark,
  faCircleCheck,
  faCircleExclamation,
  faStar,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_INFO } from '@/config/cafeConfig';
import { emitCartUpdated } from '@/lib/events';

function getCategoryIcon(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('espresso') || lower.includes('coffee') || lower.includes('latte')) {
    return faMugHot;
  }
  if (lower.includes('matcha') || lower.includes('tea') || lower.includes('brew') || lower.includes('cold')) {
    return faLeaf;
  }
  if (lower.includes('toast') || lower.includes('bread') || lower.includes('sandwich')) {
    return faBreadSlice;
  }
  if (lower.includes('bakery') || lower.includes('pastry') || lower.includes('croissant') || lower.includes('cookie')) {
    return faCookieBite;
  }
  if (lower.includes('dessert') || lower.includes('ice') || lower.includes('sweet') || lower.includes('cake')) {
    return faIceCream;
  }
  return faUtensils;
}

export default function MenuPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeProductId, setActiveProductId] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  // Check current auth status (non-blocking — menu is public for everyone)
  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
    };
    checkUser();
  }, []);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/menu/categories');

      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }

      const data = await response.json();
      setCategories(data.categories || []);
      setError('');
    } catch (err) {
      setError('Failed to load menu. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = useCallback(async () => {
    try {
      setProductsLoading(true);
      const params = new URLSearchParams();

      if (selectedCategory && selectedCategory !== 'ALL') {
        params.set('category', selectedCategory);
      }
      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }

      const qs = params.toString();
      const url = `/api/menu/products${qs ? `?${qs}` : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const data = await response.json();
      setProducts(data.products || []);
      setError('');
    } catch (err) {
      setError('Failed to load products.');
    } finally {
      setProductsLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, searchQuery ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchProducts, searchQuery]);

  const handleQuickAdd = async (product) => {
    if (!user) {
      showToast('Please sign in to add items to your cart.', 'info');
      setTimeout(() => router.push('/login'), 650);
      return;
    }

    // If product has variants, let the user select a variant in the modal
    if (product.hasVariants && product.variants?.length > 0) {
      setActiveProductId(product._id);
      return;
    }

    setAddingId(product._id);
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          showToast('Please sign in to add items to your cart.', 'info');
          setTimeout(() => router.push('/login'), 650);
          return;
        }
        throw new Error(data.error || 'Failed to add to cart');
      }

      emitCartUpdated();
      showToast(`${product.name} added to your cart.`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not add item to cart.', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-28 pb-20">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            className={`fixed top-24 right-4 sm:right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-xl text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-[#2C1717]/95 border-red-500/40 text-red-200'
                : toast.type === 'info'
                  ? 'bg-[#261D14]/95 border-[#D99B52]/50 text-[#F5EFE6]'
                  : 'bg-[#172419]/95 border-emerald-500/40 text-emerald-200'
            }`}
          >
            <FontAwesomeIcon
              icon={toast.type === 'error' ? faCircleExclamation : faCircleCheck}
              className={`w-4 h-4 shrink-0 ${
                toast.type === 'error'
                  ? 'text-red-400'
                  : toast.type === 'info'
                    ? 'text-[#D99B52]'
                    : 'text-emerald-400'
              }`}
            />
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 text-[#9D8B7E] hover:text-[#F5EFE6]"
              aria-label="Dismiss notification"
            >
              <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Controls Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#3A2E26]"
        >
          <div>
            <span className="eyebrow mb-2">
              <FontAwesomeIcon icon={faUtensils} className="w-3 h-3" />
              {CAFE_INFO.tagline}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F5EFE6]">
              Menu
            </h1>
            <p className="text-sm sm:text-base text-[#C8B9A6] mt-2">
              Small-batch espresso, crisp bread toasts, and pastries baked warm every morning.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80 lg:w-96 shrink-0">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="w-4 h-4 text-[#9D8B7E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coffee, toast, pastries..."
              aria-label="Search menu items"
              className="w-full pl-11 pr-10 py-3 rounded-xl bg-[#1C1613] border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#9D8B7E] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[#9D8B7E] hover:text-[#F5EFE6] hover:bg-[#261E1A]"
              >
                <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Category Pills */}
        <div className="py-6 flex items-center gap-2.5 overflow-x-auto no-scrollbar sm:flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all duration-200 border ${
              selectedCategory === 'ALL'
                ? 'bg-[#D99B52] text-[#120E0C] border-[#D99B52] font-semibold shadow-[0_0_20px_rgba(217,155,82,0.28)]'
                : 'bg-[#1C1613] text-[#C8B9A6] border-[#3A2E26] hover:border-[#D99B52]/60 hover:text-[#F5EFE6]'
            }`}
          >
            <FontAwesomeIcon icon={faUtensils} className="w-3.5 h-3.5" />
            <span>All</span>
          </button>

          {categories.map((category) => {
            const active = selectedCategory === category._id;
            return (
              <button
                key={category._id}
                type="button"
                onClick={() => setSelectedCategory(category._id)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all duration-200 border ${
                  active
                    ? 'bg-[#D99B52] text-[#120E0C] border-[#D99B52] font-semibold shadow-[0_0_20px_rgba(217,155,82,0.28)]'
                    : 'bg-[#1C1613] text-[#C8B9A6] border-[#3A2E26] hover:border-[#D99B52]/60 hover:text-[#F5EFE6]'
                }`}
              >
                <FontAwesomeIcon
                  icon={getCategoryIcon(category.name)}
                  className="w-3.5 h-3.5"
                />
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-[#2C1717] border border-red-500/30 text-red-200 text-sm">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading State */}
        {(loading && categories.length === 0) || (productsLoading && products.length === 0) ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-xl border border-[#3A2E26] bg-[#1C1613] overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-[4/3] bg-[#261E1A]" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 bg-[#261E1A] rounded" />
                  <div className="h-4 w-full bg-[#261E1A] rounded" />
                  <div className="h-4 w-4/5 bg-[#261E1A] rounded" />
                  <div className="pt-3 flex justify-between items-center">
                    <div className="h-6 w-16 bg-[#261E1A] rounded" />
                    <div className="h-9 w-28 bg-[#261E1A] rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="my-12 rounded-2xl border border-[#3A2E26] bg-[#1C1613] p-12 text-center max-w-lg mx-auto">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52] mb-4">
              <FontAwesomeIcon icon={faMugHot} className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#F5EFE6] mb-2">
              No items found
            </h2>
            <p className="text-sm text-[#9D8B7E] mb-6">
              {searchQuery
                ? `We couldn't find anything matching "${searchQuery}". Try a different keyword or browse all items.`
                : 'No menu items are currently available in this category.'}
            </p>
            {(searchQuery || selectedCategory !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('ALL');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] transition-colors"
              >
                Show All Items
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product, idx) => (
              <ProductCard
                key={product._id}
                product={product}
                index={idx}
                adding={addingId === product._id}
                onView={() => setActiveProductId(product._id)}
                onAddToCart={() => handleQuickAdd(product)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {activeProductId && (
          <ProductDetailModal
            key={`modal-${activeProductId}`}
            productId={activeProductId}
            user={user}
            onClose={() => setActiveProductId(null)}
            onAdded={(name, qty) => {
              emitCartUpdated();
              showToast(`Added ${qty} × ${name} to your cart.`, 'success');
            }}
            onRequireAuth={() => {
              setActiveProductId(null);
              showToast('Please sign in to add items to your cart.', 'info');
              setTimeout(() => router.push('/login'), 650);
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function ProductCard({ product, index, adding, onView, onAddToCart }) {
  const categoryName = product.category?.name;
  const displayPrice = product.hasVariants
    ? `₹${product.basePrice}`
    : `₹${product.basePrice}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.35), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.02 }}
      className="group flex flex-col h-full rounded-xl overflow-hidden border border-[#3A2E26] bg-[#1C1613] hover:border-[#D99B52]/70 hover:shadow-[0_14px_38px_rgba(217,155,82,0.12)] transition-all duration-300"
    >
      {/* Constrained Fixed Aspect Image Container */}
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-t-xl bg-[#241C18] shrink-0">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#6B5847] gap-2">
            <FontAwesomeIcon icon={getCategoryIcon(categoryName)} className="w-10 h-10" />
            <span className="font-mono text-[10px] uppercase tracking-widest">Urban Bites</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/70 via-transparent to-transparent"
        />

        {/* Category Badge */}
        {categoryName && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#120E0C]/80 backdrop-blur-md border border-[#3A2E26] text-[11px] font-mono text-[#E8B77A]">
            <FontAwesomeIcon icon={getCategoryIcon(categoryName)} className="w-3 h-3 text-[#D99B52]" />
            <span>{categoryName}</span>
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="bg-[#1C1613] p-5 rounded-b-xl flex flex-col justify-between flex-1 gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-[#F5EFE6] leading-snug group-hover:text-[#E8B77A] transition-colors">
              {product.name}
            </h3>
          </div>

          {/* Subtle tags row */}
          <div className="flex flex-wrap items-center gap-1.5">
            {product.hasVariants && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D99B52]/12 border border-[#D99B52]/30 text-[10px] font-mono uppercase tracking-wider text-[#E8B77A]">
                <FontAwesomeIcon icon={faStar} className="w-2.5 h-2.5" />
                {product.variants.length} options
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-mono uppercase tracking-wider text-emerald-300">
              <FontAwesomeIcon icon={faLeaf} className="w-2.5 h-2.5" />
              Fresh
            </span>
          </div>

          {product.description ? (
            <p className="text-sm text-[#C8B9A6] line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          ) : (
            <p className="text-sm text-[#9D8B7E] italic line-clamp-2">
              Handcrafted to order at {CAFE_INFO.name}.
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[#3A2E26]/70 space-y-3">
          {/* Price Row */}
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-[#9D8B7E]">
              {product.hasVariants ? 'Starting from' : 'Price'}
            </span>
            <span className="font-mono tabular-nums text-xl font-semibold text-[#D99B52]">
              {displayPrice}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onView}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#3A2E26] bg-[#241C18]/60 text-[#F5EFE6] text-sm font-medium hover:border-[#D99B52] hover:text-[#D99B52] transition-colors"
            >
              <FontAwesomeIcon icon={faEye} className="w-3.5 h-3.5" />
              <span>View</span>
            </button>
            <button
              type="button"
              onClick={onAddToCart}
              disabled={adding}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#D99B52] text-[#120E0C] text-sm font-semibold hover:bg-[#E8B77A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              <FontAwesomeIcon
                icon={adding ? faSpinner : faPlus}
                spin={adding}
                className="w-3.5 h-3.5"
              />
              <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function ProductDetailModal({ productId, user, onClose, onAdded, onRequireAuth }) {
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProductDetail = async () => {
      try {
        const response = await fetch(`/api/menu/products/${productId}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch product details');
        }
        const data = await response.json();
        setProduct(data.product);
        if (data.product.hasVariants && data.product.variants.length > 0) {
          setSelectedVariant(data.product.variants[0].id);
        }
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetail();
  }, [productId]);

  const handleQuantityChange = (value) => {
    setQuantity(Math.max(1, value));
  };

  const handleAddToCart = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }

    setAdding(true);
    setError('');

    try {
      const payload = {
        productId,
        quantity,
      };
      if (selectedVariant) {
        payload.selectedVariant = { variantId: selectedVariant };
      }

      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          onRequireAuth();
          return;
        }
        setError(data.error || 'Failed to add to cart');
        setAdding(false);
        return;
      }

      onAdded(product?.name || 'Item', quantity);
      onClose();
    } catch {
      setError('An error occurred. Please try again.');
      setAdding(false);
    }
  };

  const selectedVariantData = product?.variants?.find((v) => v.id === selectedVariant);
  const finalPrice = selectedVariantData ? selectedVariantData.price : product?.basePrice || 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#1C1613] border border-[#3A2E26] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        {loading ? (
          <div className="p-16 text-center">
            <FontAwesomeIcon icon={faSpinner} spin className="w-8 h-8 text-[#D99B52] mb-3" />
            <p className="text-sm text-[#C8B9A6]">Loading item details...</p>
          </div>
        ) : error && !product ? (
          <div className="p-10 text-center space-y-4">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-8 h-8 text-red-400" />
            <p className="text-red-200 font-medium">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A]"
            >
              Close
            </button>
          </div>
        ) : product ? (
          <>
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 bg-[#1C1613]/95 backdrop-blur-md border-b border-[#3A2E26] px-6 py-4 flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[#F5EFE6] truncate">
                {product.name}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[#261E1A] border border-[#3A2E26] text-[#C8B9A6] hover:text-[#F5EFE6] hover:border-[#D99B52] flex items-center justify-center shrink-0 transition-colors"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {error && (
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#2C1717] border border-red-500/30 text-red-200 text-sm">
                  <FontAwesomeIcon icon={faCircleExclamation} className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Image */}
              <div className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#241C18] border border-[#3A2E26]">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#6B5847] gap-2">
                    <FontAwesomeIcon icon={faMugHot} className="w-12 h-12" />
                    <span className="font-mono text-xs uppercase tracking-widest">
                      No image available
                    </span>
                  </div>
                )}
              </div>

              {product.description && (
                <p className="text-[#C8B9A6] leading-relaxed">{product.description}</p>
              )}

              {/* Variants */}
              {product.hasVariants && product.variants?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#D99B52]">
                    Select Variant
                  </h3>
                  <div className="space-y-2">
                    {product.variants.map((variant) => {
                      const active = selectedVariant === variant.id;
                      return (
                        <label
                          key={variant.id}
                          className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-[#D99B52] bg-[#D99B52]/10'
                              : 'border-[#3A2E26] bg-[#120E0C]/60 hover:border-[#6B5847]'
                          } ${!variant.isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <input
                            type="radio"
                            name="variant"
                            value={variant.id}
                            checked={active}
                            onChange={(e) => setSelectedVariant(e.target.value)}
                            disabled={!variant.isAvailable}
                            className="accent-[#D99B52] h-4 w-4"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-[#F5EFE6] text-sm">{variant.name}</p>
                            {!variant.isAvailable && (
                              <p className="text-xs text-red-400">Currently unavailable</p>
                            )}
                          </div>
                          <span className="font-mono tabular-nums font-semibold text-[#D99B52]">
                            ₹{variant.price}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer: Total + Quantity + Add */}
              <div className="p-4 sm:p-5 rounded-xl bg-[#120E0C] border border-[#3A2E26] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#9D8B7E]">
                    Total Price
                  </p>
                  <p className="font-mono tabular-nums text-3xl font-bold text-[#D99B52]">
                    ₹{finalPrice * quantity}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-[#3A2E26] bg-[#1C1613] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="px-3 py-2.5 text-[#C8B9A6] hover:text-[#F5EFE6] hover:bg-[#261E1A] disabled:opacity-40 transition-colors"
                    >
                      <FontAwesomeIcon icon={faMinus} className="w-3 h-3" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
                      aria-label="Quantity"
                      className="w-12 text-center bg-transparent text-[#F5EFE6] font-mono text-sm py-2 outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      aria-label="Increase quantity"
                      className="px-3 py-2.5 text-[#C8B9A6] hover:text-[#F5EFE6] hover:bg-[#261E1A] transition-colors"
                    >
                      <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={(product.hasVariants && !selectedVariant) || adding}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
                  >
                    <FontAwesomeIcon
                      icon={adding ? faSpinner : faBagShopping}
                      spin={adding}
                      className="w-4 h-4"
                    />
                    <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
