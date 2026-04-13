import { MenuItem } from './menu';
import { Table } from './table';

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'served'
  | 'paid'
  | 'cancelled';

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  item_note: string | null;
  price_at_order: number;
  menu_item?: MenuItem;
}

export interface Order {
  id: string;
  restaurant_id: string;
  table_id: string;
  status: OrderStatus;
  total: number;
  customer_note: string | null;
  created_at: string;
  items?: OrderItem[];
  table?: Table;
}

export type OrderItemInsert = Omit<OrderItem, 'id' | 'menu_item'>;
export type OrderInsert = Omit<Order, 'id' | 'created_at' | 'items' | 'table'>;
