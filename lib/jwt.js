import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Generate a JWT token
 */
export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Verify a JWT token
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Set JWT token in HTTP-only cookie
 */
export async function setTokenCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
}

/**
 * Clear JWT token cookie
 */
export async function clearTokenCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
}

/**
 * Get token from cookies
 */
export async function getTokenFromCookies() {
  const cookieStore = await cookies();
  return cookieStore.get('token')?.value;
}

/**
 * Get authenticated user from token
 */
export async function getAuthenticatedUser() {
  const token = await getTokenFromCookies();
  if (!token) return null;

  const decoded = verifyToken(token);
  return decoded;
}
