/**
 * Lightweight browser event helpers for keeping Navbar auth/cart badge
 * synchronized with mutations happening on Menu, Cart, Login, and Register pages.
 */

export const CART_UPDATED_EVENT = 'urban-bites:cart-updated';
export const AUTH_UPDATED_EVENT = 'urban-bites:auth-updated';

export function emitCartUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}

export function emitAuthUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_UPDATED_EVENT));
  }
}
