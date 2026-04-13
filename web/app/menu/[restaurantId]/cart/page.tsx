import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Restaurant } from '@/lib/types';
import { CartClient } from './_components/CartClient';

interface PageProps {
  params: Promise<{ restaurantId: string }>;
}

export default async function CartPage({ params }: PageProps) {
  const { restaurantId } = await params;

  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', restaurantId)
    .maybeSingle();

  if (!restaurant) notFound();

  return <CartClient restaurant={restaurant as Restaurant} />;
}
