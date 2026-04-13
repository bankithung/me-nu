export interface Restaurant {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  created_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  images: string[];
  available: boolean;
  sort_order: number;
  created_at: string;
}

export interface Table {
  id: string;
  restaurant_id: string;
  table_number: string;
  qr_token: string;
  created_at: string;
}

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'served'
  | 'paid'
  | 'cancelled';

export interface Order {
  id: string;
  restaurant_id: string;
  table_id: string;
  status: OrderStatus;
  total: number;
  customer_note: string | null;
  created_at: string;
}

export interface CartItem {
  menu_item_id: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  note?: string;
}
