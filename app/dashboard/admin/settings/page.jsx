'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './settings.module.css';

export default function AdminSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    cafeName: '',
    cafeEmail: '',
    cafeMobile: '',
    cafeAddress: '',
    cafeCity: '',
    cafeState: '',
    cafePincode: '',
    openingTime: '',
    closingTime: '',
    dineInEnabled: true,
    takeawayEnabled: true,
    maxTablesAvailable: 10,
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/cafe-settings');

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch settings');
      }

      const data = await response.json();
      setSettings(data.settings);
      setFormData(data.settings || {});
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/admin/cafe-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update settings');
      }

      setSuccess('Settings updated successfully!');
      setSettings(data.settings);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>Loading settings...</div>
    );
  }

  return (
    <div className={styles.settingsPage}>
      {/* Header */}
      <div className={styles.header}>
        <h1>Café Settings</h1>
        <Link href="/dashboard/admin" className={styles.backLink}>
          ← Back to Dashboard
        </Link>
      </div>

      {error && (
        <div className={styles.error}>{error}</div>
      )}

      {success && (
        <div className={styles.success}>{success}</div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Basic Information */}
        <div className={styles.section}>
          <h2>Basic Information</h2>

          <div className={styles.formGroup}>
            <label htmlFor="cafeName">Café Name *</label>
            <input
              type="text"
              id="cafeName"
              name="cafeName"
              value={formData.cafeName || ''}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="cafeEmail">Email Address *</label>
              <input
                type="email"
                id="cafeEmail"
                name="cafeEmail"
                value={formData.cafeEmail || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="cafeMobile">Mobile Number *</label>
              <input
                type="tel"
                id="cafeMobile"
                name="cafeMobile"
                value={formData.cafeMobile || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className={styles.section}>
          <h2>Location</h2>

          <div className={styles.formGroup}>
            <label htmlFor="cafeAddress">Address *</label>
            <textarea
              id="cafeAddress"
              name="cafeAddress"
              value={formData.cafeAddress || ''}
              onChange={handleChange}
              required
              rows="3"
              className={styles.textarea}
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="cafeCity">City *</label>
              <input
                type="text"
                id="cafeCity"
                name="cafeCity"
                value={formData.cafeCity || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="cafeState">State *</label>
              <input
                type="text"
                id="cafeState"
                name="cafeState"
                value={formData.cafeState || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="cafePincode">Pincode *</label>
              <input
                type="text"
                id="cafePincode"
                name="cafePincode"
                value={formData.cafePincode || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>
          </div>
        </div>

        {/* Operating Hours */}
        <div className={styles.section}>
          <h2>Operating Hours</h2>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="openingTime">Opening Time *</label>
              <input
                type="time"
                id="openingTime"
                name="openingTime"
                value={formData.openingTime || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="closingTime">Closing Time *</label>
              <input
                type="time"
                id="closingTime"
                name="closingTime"
                value={formData.closingTime || ''}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>
          </div>
        </div>

        {/* Service Options */}
        <div className={styles.section}>
          <h2>Service Options</h2>

          <div className={styles.checkboxGroup}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="dineInEnabled"
                checked={formData.dineInEnabled || false}
                onChange={handleChange}
                className={styles.checkbox}
              />
              <span>Enable Dine-In Orders</span>
            </label>
          </div>

          <div className={styles.checkboxGroup}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="takeawayEnabled"
                checked={formData.takeawayEnabled || false}
                onChange={handleChange}
                className={styles.checkbox}
              />
              <span>Enable Takeaway Orders</span>
            </label>
          </div>

          {formData.dineInEnabled && (
            <div className={styles.formGroup}>
              <label htmlFor="maxTablesAvailable">Maximum Tables Available *</label>
              <input
                type="number"
                id="maxTablesAvailable"
                name="maxTablesAvailable"
                value={formData.maxTablesAvailable || 10}
                onChange={handleChange}
                min="1"
                className={styles.input}
              />
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className={styles.formActions}>
          <button
            type="submit"
            disabled={updating}
            className={styles.submitBtn}
          >
            {updating ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
