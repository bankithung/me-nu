export interface Restaurant {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  created_at: string;
}

export type RestaurantInsert = Omit<Restaurant, 'id' | 'created_at'>;
export type RestaurantUpdate = Partial<Omit<Restaurant, 'id' | 'owner_id' | 'created_at'>>;
