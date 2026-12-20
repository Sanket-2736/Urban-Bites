'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFolderOpen,
  faUtensils,
  faPlus,
  faPenToSquare,
  faTrash,
  faClipboardList,
} from '@fortawesome/free-solid-svg-icons';
import styles from './menu.module.css';

export default function MenuManagementPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'categories';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, [activeTab, searchQuery, categoryFilter, availabilityFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'categories') {
        const response = await fetch('/api/admin/categories');
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        setCategories(data.categories);
      } else if (activeTab === 'products') {
        let url = '/api/admin/products';
        const params = new URLSearchParams();

        if (searchQuery) params.append('search', searchQuery);
        if (categoryFilter) params.append('category', categoryFilter);

        if (params.toString()) {
          url += '?' + params.toString();
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();

        // Apply availability filter client-side
        let filtered = data.products;
        if (availabilityFilter === 'available') {
          filtered = filtered.filter((p) => p.isAvailable && !p.isOutOfStock);
        } else if (availabilityFilter === 'outofstock') {
          filtered = filtered.filter((p) => p.isOutOfStock);
        } else if (availabilityFilter === 'unavailable') {
          filtered = filtered.filter((p) => !p.isAvailable);
        }

        setProducts(filtered);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete category');
      }

      setCategories(categories.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete product');
      }

      setProducts(products.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={styles.menuPage}>
      {/* Header */}
      <div className={styles.header}>
        <h1>Menu Management</h1>
        <p>Manage categories and products for your cafe</p>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'categories' ? styles.active : ''}`}
          onClick={() => {
            setActiveTab('categories');
            setSearchQuery('');
            setCategoryFilter('');
            setAvailabilityFilter('all');
          }}
        >
          <FontAwesomeIcon icon={faFolderOpen} /> Categories
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'products' ? styles.active : ''}`}
          onClick={() => {
            setActiveTab('products');
          }}
        >
          <FontAwesomeIcon icon={faUtensils} /> Products
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className={styles.tabContent}>
          <div className={styles.sectionHeader}>
            <h2>Categories</h2>
            <Link href="/dashboard/admin/categories/new" className={styles.addButton}>
              <FontAwesomeIcon icon={faPlus} /> Add Category
            </Link>
          </div>

          {loading ? (
            <div className={styles.loading}>Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className={styles.empty}>
              <p>No categories yet</p>
              <Link href="/dashboard/admin/categories/new" className={styles.linkButton}>
                Create your first category
              </Link>
            </div>
          ) : (
            <div className={styles.grid}>
              {categories.map((category) => (
                <div key={category._id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <h3>{category.name}</h3>
                    <div className={styles.cardMeta}>
                      {category.isActive ? (
                        <span className={styles.badgeActive}>Active</span>
                      ) : (
                        <span className={styles.badgeInactive}>Inactive</span>
                      )}
                    </div>
                  </div>

                  {category.imageUrl && (
                    <img src={category.imageUrl} alt={category.name} className={styles.cardImage} />
                  )}

                  {category.description && (
                    <p className={styles.description}>{category.description}</p>
                  )}

                  <div className={styles.cardActions}>
                    <Link
                      href={`/dashboard/admin/categories/${category._id}/edit`}
                      className={styles.editButton}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} /> Edit
                    </Link>
                    <button
                      onClick={() => handleDeleteCategory(category._id)}
                      className={styles.deleteButton}
                    >
                      <FontAwesomeIcon icon={faTrash} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className={styles.tabContent}>
          <div className={styles.sectionHeader}>
            <h2>Products</h2>
            <Link href="/dashboard/admin/products/new" className={styles.addButton}>
              <FontAwesomeIcon icon={faPlus} /> Add Product
            </Link>
          </div>

          {/* Filters */}
          <div className={styles.filterSection}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Search products by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <div className={styles.filterGroup}>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="outofstock">Out of Stock</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className={styles.loading}>Loading products...</div>
          ) : products.length === 0 ? (
            <div className={styles.empty}>
              <p>No products found</p>
              <Link href="/dashboard/admin/products/new" className={styles.linkButton}>
                Create your first product
              </Link>
            </div>
          ) : (
            <div className={styles.table}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Base Price</th>
                    <th>Variants</th>
                    <th>Status</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td className={styles.nameCell}>
                        {product.imageUrl && (
                          <img src={product.imageUrl} alt={product.name} className={styles.thumbnail} />
                        )}
                        <div>
                          <strong>{product.name}</strong>
                          {product.description && (
                            <p className={styles.description}>{product.description.substring(0, 50)}</p>
                          )}
                        </div>
                      </td>
                      <td>{product.category?.name || '-'}</td>
                      <td>₹{product.basePrice}</td>
                      <td>
                        {product.variants && product.variants.length > 0 ? (
                          <span className={styles.badgeInfo}>{product.variants.length} variants</span>
                        ) : (
                          <span className={styles.badgeNeutral}>No variants</span>
                        )}
                      </td>
                      <td>
                        {product.isAvailable ? (
                          <span className={styles.badgeActive}>Available</span>
                        ) : (
                          <span className={styles.badgeInactive}>Unavailable</span>
                        )}
                      </td>
                      <td>
                        {product.isOutOfStock ? (
                          <span className={styles.badgeWarning}>Out of Stock</span>
                        ) : (
                          <span className={styles.badgeSuccess}>In Stock</span>
                        )}
                      </td>
                      <td className={styles.actions}>
                        <Link
                          href={`/dashboard/admin/products/${product._id}/edit`}
                          className={styles.smallButton}
                          aria-label="Edit product"
                        >
                          <FontAwesomeIcon icon={faPenToSquare} />
                        </Link>
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className={styles.smallDeleteButton}
                          aria-label="Delete product"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Quick Links */}
      <div className={styles.quickLinks}>
        <h3>Quick Links</h3>
        <div className={styles.linkGrid}>
          <Link href="/dashboard/admin/categories/new" className={styles.quickLink}>
            <span><FontAwesomeIcon icon={faPlus} /></span> New Category
          </Link>
          <Link href="/dashboard/admin/products/new" className={styles.quickLink}>
            <span><FontAwesomeIcon icon={faPlus} /></span> New Product
          </Link>
          <Link href="/dashboard/admin/menu?tab=products" className={styles.quickLink}>
            <span><FontAwesomeIcon icon={faClipboardList} /></span> All Products
          </Link>
          <Link href="/dashboard/admin/menu?tab=categories" className={styles.quickLink}>
            <span><FontAwesomeIcon icon={faFolderOpen} /></span> All Categories
          </Link>
        </div>
      </div>
    </div>
  );
}
