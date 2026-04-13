export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  created_at: string;
}

export type CategoryInsert = Omit<Category, 'id' | 'created_at'>;
export type CategoryUpdate = Partial<Omit<Category, 'id' | 'restaurant_id' | 'created_at'>>;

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
  category?: Category;
}

export type MenuItemInsert = Omit<MenuItem, 'id' | 'created_at' | 'category'>;
export type MenuItemUpdate = Partial<
  Omit<MenuItem, 'id' | 'restaurant_id' | 'created_at' | 'category'>
>;
