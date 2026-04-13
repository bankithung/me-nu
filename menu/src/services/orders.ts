import { supabase } from './supabase';
import { Order, OrderStatus } from '@app-types/index';

export interface ListOrdersOptions {
  restaurantId: string;
  statuses?: OrderStatus[];
  limit?: number;
}

export const listOrders = async ({
  restaurantId,
  statuses,
  limit = 100,
}: ListOrdersOptions): Promise<Order[]> => {
  let query = supabase
    .from('orders')
    .select(`
      *,
      table:tables(*),
      items:order_items(*, menu_item:menu_items(*))
    `)
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (statuses?.length) {
    query = query.in('status', statuses);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Order[];
};

export const getOrder = async (id: string): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      table:tables(*),
      items:order_items(*, menu_item:menu_items(*))
    `)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Order | null;
};

export const updateOrderStatus = async (
  id: string,
  status: OrderStatus,
): Promise<Order> => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Order;
};
