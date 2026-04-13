import { useEffect } from 'react';
import { supabase } from '@services/supabase';
import { alertNewOrder } from '@utils/sound';
import { Order } from '@app-types/index';

type Handler = (order: Order) => void;

export const useRealtimeOrders = (
  restaurantId: string | null,
  onNewOrder: Handler,
  onUpdatedOrder?: Handler,
) => {
  useEffect(() => {
    if (!restaurantId) return undefined;

    const channel = supabase
      .channel(`orders:${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        payload => {
          alertNewOrder();
          onNewOrder(payload.new as Order);
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        payload => {
          onUpdatedOrder?.(payload.new as Order);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, onNewOrder, onUpdatedOrder]);
};
