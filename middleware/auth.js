import { verifyToken } from '@/lib/jwt';
import { cookies } from 'next/headers';

/**
 * Verify authentication middleware
 * Returns decoded user data or null
 */
export async function verifyAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    return null;
  }

  const decoded = verifyToken(token);
  return decoded;
}

/**
 * Require authentication
 * Throws error if not authenticated
 */
export async function requireAuth() {
  const user = await verifyAuth();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

/**
 * Check if user has specific role
 */
export async function checkRole(requiredRole) {
  const user = await verifyAuth();
  if (!user) {
    throw new Error('Unauthorized');
  }

  if (user.role !== requiredRole) {
    throw new Error('Forbidden');
  }

  return user;
}

/**
 * Require admin role
 */
export async function requireAdmin() {
  return checkRole('ADMIN');
}

/**
 * Require customer role
 */
export async function requireCustomer() {
  return checkRole('CUSTOMER');
}
