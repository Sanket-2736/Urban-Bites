'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function MenuPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/menu/categories');

      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }

      const data = await response.json();
      setCategories(data.categories);

      // Set first category as selected
      if (data.categories.length > 0) {
        setSelectedCategory(data.categories[0]._id);
      }

      setError('');
    } catch (err) {
      setError('Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory || searchQuery) {
      fetchProducts();
    }
  }, [selectedCategory, searchQuery]);

  const fetchProducts = async () => {
    try {
      let url = '/api/menu/products?';

      if (selectedCategory) {
        url += `category=${selectedCategory}`;
      }

      if (searchQuery) {
        url += `${selectedCategory ? '&' : ''}search=${encodeURIComponent(searchQuery)}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const data = await response.json();
      setProducts(data.products);
    } catch (err) {
      setError('Failed to load products');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            Urban Bites
          </Link>
          <div className="space-x-4">
            <Link href="/dashboard/customer" className="text-gray-700 hover:text-gray-900">
              Dashboard
            </Link>
            <Link href="/api/auth/logout" className="text-red-600 hover:text-red-700">
              Logout
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Menu</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {loading && categories.length === 0 ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-600">Loading menu...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Search */}
              <div className="bg-white rounded-lg shadow p-4 mb-6">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Categories */}
              <div className="bg-white rounded-lg shadow p-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category._id}
                      onClick={() => {
                        setSelectedCategory(category._id);
                        setSearchQuery('');
                      }}
                      className={`w-full text-left px-4 py-2 rounded-lg font-medium transition ${
                        selectedCategory === category._id
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="lg:col-span-3">
              {products.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                  <p className="text-gray-600">No items found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ProductCard({ product }) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <div className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition">
        {product.imageUrl && (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-40 object-cover"
          />
        )}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
          {product.description && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{product.description}</p>
          )}

          <div className="mt-4 flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600">
                {product.hasVariants ? 'Starting from' : 'Price'}
              </p>
              <p className="text-xl font-bold text-gray-900">₹{product.basePrice}</p>
            </div>
            <button
              onClick={() => setShowDetails(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              View
            </button>
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {showDetails && (
        <ProductDetailModal
          key={`modal-${product._id}`}
          productId={product._id}
          onClose={() => setShowDetails(false)}
        />
      )}
    </>
  );
}

function ProductDetailModal({ productId, onClose }) {
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchProductDetail();
  }, [productId]);

  const fetchProductDetail = async () => {
    try {
      console.log('Fetching product:', productId);
      const response = await fetch(`/api/menu/products/${productId}`);

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch product details');
      }

      const data = await response.json();
      console.log('Product data:', data);
      
      setProduct(data.product);

      // Auto-select first available variant
      if (data.product.hasVariants && data.product.variants.length > 0) {
        setSelectedVariant(data.product.variants[0].id);
      }

      setError('');
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (value) => {
    const newQuantity = Math.max(1, value);
    setQuantity(newQuantity);
  };

  const handleAddToCart = async () => {
    setAdding(true);
    setError('');

    try {
      const payload = {
        productId,
        quantity,
      };

      if (selectedVariant) {
        payload.selectedVariant = {
          variantId: selectedVariant,
        };
      }

      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to add to cart');
        setAdding(false);
        return;
      }

      // Show success message
      alert(`Added ${quantity} item(s) to cart!`);
      onClose();
    } catch (err) {
      setError('An error occurred');
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <button
            onClick={onClose}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const selectedVariantData = product.variants?.find((v) => v.id === selectedVariant);
  const finalPrice = selectedVariantData ? selectedVariantData.price : product.basePrice;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-80 object-cover rounded-lg mb-4"
              onError={(e) => {
                console.error('Image failed to load:', product.imageUrl);
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-80 bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-4xl mb-2">🖼️</div>
                <p>No image available</p>
              </div>
            </div>
          )}

          {product.description && (
            <p className="text-gray-700 mb-4">{product.description}</p>
          )}

          {/* Variants */}
          {product.hasVariants && product.variants.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Variant</h3>
              <div className="space-y-2">
                {product.variants.map((variant) => (
                  <label
                    key={variant.id}
                    className="flex items-center p-3 border-2 rounded-lg cursor-pointer transition"
                    style={{
                      borderColor: selectedVariant === variant.id ? '#2563eb' : '#d1d5db',
                      backgroundColor: selectedVariant === variant.id ? '#eff6ff' : '#ffffff',
                    }}
                  >
                    <input
                      type="radio"
                      name="variant"
                      value={variant.id}
                      checked={selectedVariant === variant.id}
                      onChange={(e) => setSelectedVariant(e.target.value)}
                      disabled={!variant.isAvailable}
                      className="h-4 w-4"
                    />
                    <div className="ml-3 flex-grow">
                      <p className="font-medium text-gray-900">{variant.name}</p>
                      {!variant.isAvailable && (
                        <p className="text-xs text-red-600">Not available</p>
                      )}
                    </div>
                    <p className="font-semibold text-gray-900">₹{variant.price}</p>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Quantity and Add to Cart */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Total Price</p>
                <p className="text-3xl font-bold text-gray-900">₹{finalPrice * quantity}</p>
              </div>
              <div className="flex items-center gap-4">
                {/* Quantity Controls */}
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="px-3 py-2 text-gray-700 hover:bg-gray-200 font-semibold"
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                    className="w-16 text-center border-l border-r border-gray-300 py-2 outline-none"
                    min="1"
                  />
                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="px-3 py-2 text-gray-700 hover:bg-gray-200 font-semibold"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium text-lg disabled:opacity-50 whitespace-nowrap"
                  disabled={product.hasVariants && !selectedVariant || adding}
                >
                  {adding ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
