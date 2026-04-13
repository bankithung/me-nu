import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Order, Restaurant } from '@/lib/types';
import { OrderStatusClient } from './_components/OrderStatusClient';

interface PageProps {
  params: Promise<{ restaurantId: string; orderId: string }>;
}

export default async function OrderStatusPage({ params }: PageProps) {
  const { restaurantId, orderId } = await params;

  const [orderRes, restaurantRes, itemsRes] = await Promise.all([
    supabase
      .from('orders')
      .select('*, table:tables(table_number)')
      .eq('id', orderId)
      .eq('restaurant_id', restaurantId)
      .maybeSingle(),
    supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .maybeSingle(),
    supabase
      .from('order_items')
      .select('*, menu_item:menu_items(name)')
      .eq('order_id', orderId),
  ]);

  const order = orderRes.data as (Order & { table?: { table_number: string } }) | null;
  const restaurant = restaurantRes.data as Restaurant | null;
  if (!order || !restaurant) notFound();

  const items = (itemsRes.data ?? []) as Array<{
    id: string;
    quantity: number;
    item_note: string | null;
    price_at_order: number;
    menu_item: { name: string } | null;
  }>;

  return (
    <OrderStatusClient
      initialOrder={order}
      restaurant={restaurant}
      items={items}
      tableNumber={order.table?.table_number ?? null}
    />
  );
}
