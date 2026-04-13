import { CartItem } from './types';

const KEY_PREFIX = 'menu.cart.';

export const cartKey = (restaurantId: string) => `${KEY_PREFIX}${restaurantId}`;
export const tableKey = (restaurantId: string) =>
  `menu.table.${restaurantId}`;

export const loadCart = (restaurantId: string): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(cartKey(restaurantId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveCart = (restaurantId: string, items: CartItem[]): void => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(cartKey(restaurantId), JSON.stringify(items));
};

export const clearCart = (restaurantId: string): void => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(cartKey(restaurantId));
};

export const saveTableToken = (
  restaurantId: string,
  token: string,
): void => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(tableKey(restaurantId), token);
};

export const loadTableToken = (restaurantId: string): string | null => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(tableKey(restaurantId));
};

export const cartTotal = (items: CartItem[]): number =>
  items.reduce((sum, i) => sum + i.price * i.quantity, 0);

export const cartCount = (items: CartItem[]): number =>
  items.reduce((sum, i) => sum + i.quantity, 0);

export const formatPrice = (amount: number): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
};
