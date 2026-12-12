'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
      password: '', // Will be filled by user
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

      // Redirect based on role
      if (data.user.role === 'ADMIN') {
        router.push('/dashboard/admin');
      } else {
        router.push('/menu');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
        {/* Login Mode Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={handleCustomerLogin}
            className={`flex-1 py-3 text-center font-medium transition-colors ${
              loginMode === 'customer'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Customer Login
          </button>
          <button
            onClick={handleAdminLogin}
            className={`flex-1 py-3 text-center font-medium transition-colors ${
              loginMode === 'admin'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Admin Login
          </button>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">
          {loginMode === 'admin' ? 'Admin Access' : 'Welcome Back'}
        </h2>

        {loginMode === 'admin' && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
            <strong>Demo Credentials:</strong>
            <p>Email: admin@urbanbites.com</p>
            <p>Password: admin123</p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder={loginMode === 'admin' ? 'admin@urbanbites.com' : 'you@example.com'}
              readOnly={loginMode === 'admin'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder={loginMode === 'admin' ? 'admin123' : '••••••••'}
            />
          </div>

          {loginMode === 'admin' && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
              <strong>⚠️ Note:</strong> This is for demo/admin access only. Change credentials in production.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              loginMode === 'admin'
                ? 'bg-purple-600 hover:bg-purple-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Logging in...' : loginMode === 'admin' ? 'Admin Login' : 'Login'}
          </button>
        </form>

        {loginMode === 'customer' && (
          <p className="mt-6 text-center text-gray-600">
            Don't have an account?{' '}
            <Link
              href="/register"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Register here
            </Link>
          </p>
        )}

        {loginMode === 'admin' && (
          <p className="mt-6 text-center text-sm text-gray-600">
            Need customer login?{' '}
            <button
              type="button"
              onClick={handleCustomerLogin}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Switch to customer
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
