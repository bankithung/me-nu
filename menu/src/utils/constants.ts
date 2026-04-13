export const APP_NAME = 'Me-Nu';
export const APP_TAGLINE = 'Scan. Order. Serve.';

export const STORAGE_KEYS = {
  AUTH_SESSION: 'menu.auth.session',
  RESTAURANT_ID: 'menu.restaurant.id',
} as const;

export const SUPABASE_STORAGE_BUCKET = 'menu-media';

export const MAX_IMAGES_PER_ITEM = 3;

export const DEFAULT_PAGE_SIZE = 50;

export const CUSTOMER_MENU_URL_BASE = 'http://192.168.1.2:3001/menu';
