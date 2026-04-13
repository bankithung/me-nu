import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Category, MenuItem, Restaurant, Table } from '@/lib/types';
import { MenuClient } from './_components/MenuClient';

interface PageProps {
  params: Promise<{ restaurantId: string }>;
  searchParams: Promise<{ table?: string }>;
}

export default async function MenuPage({ params, searchParams }: PageProps) {
  const { restaurantId } = await params;
  const { table: qrToken } = await searchParams;

  const [restaurantRes, categoriesRes, itemsRes, tableRes] = await Promise.all([
    supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .maybeSingle(),
    supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('sort_order')
      .order('created_at'),
    supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('available', true)
      .order('sort_order'),
    qrToken
      ? supabase
          .from('tables')
          .select('*')
          .eq('qr_token', qrToken)
          .eq('restaurant_id', restaurantId)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  const restaurant = restaurantRes.data as Restaurant | null;
  if (!restaurant) notFound();

  const categories = (categoriesRes.data ?? []) as Category[];
  const items = (itemsRes.data ?? []) as MenuItem[];
  const resolvedTable = tableRes.data as Table | null;

  return (
    <MenuClient
      restaurant={restaurant}
      categories={categories}
      items={items}
      table={resolvedTable}
      requestedTableToken={qrToken ?? null}
    />
  );
}
