import { supabase } from './supabase';
import { Restaurant, RestaurantUpdate } from '@app-types/index';

export const updateRestaurant = async (
  id: string,
  patch: RestaurantUpdate,
): Promise<Restaurant> => {
  const { data, error } = await supabase
    .from('restaurants')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Restaurant;
};

export interface DashboardStats {
  todayOrdersCount: number;
  todayRevenue: number;
  activeOrdersCount: number;
  tablesCount: number;
}

export const getDashboardStats = async (
  restaurantId: string,
): Promise<DashboardStats> => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const since = startOfDay.toISOString();

  const [todayOrdersRes, activeOrdersRes, tablesRes] = await Promise.all([
    supabase
      .from('orders')
      .select('total', { count: 'exact' })
      .eq('restaurant_id', restaurantId)
      .gte('created_at', since)
      .neq('status', 'cancelled'),
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('restaurant_id', restaurantId)
      .in('status', ['pending', 'preparing']),
    supabase
      .from('tables')
      .select('id', { count: 'exact', head: true })
      .eq('restaurant_id', restaurantId),
  ]);

  if (todayOrdersRes.error) throw todayOrdersRes.error;
  if (activeOrdersRes.error) throw activeOrdersRes.error;
  if (tablesRes.error) throw tablesRes.error;

  const todayRevenue = (todayOrdersRes.data ?? []).reduce(
    (sum, row) => sum + (Number(row.total) || 0),
    0,
  );

  return {
    todayOrdersCount: todayOrdersRes.count ?? 0,
    todayRevenue,
    activeOrdersCount: activeOrdersRes.count ?? 0,
    tablesCount: tablesRes.count ?? 0,
  };
};
