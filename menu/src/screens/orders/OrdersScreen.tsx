import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { EmptyState, SafeArea, Text } from '@components/common';
import { OrderCard } from '@components/orders/OrderCard';
import { colors, radius, spacing } from '@theme/index';
import { useAuthStore, selectRestaurantId } from '@stores/useAuthStore';
import { getOrder, listOrders } from '@services/orders';
import { useRealtimeOrders } from '@hooks/useRealtimeOrders';
import { Order, OrderStatus } from '@app-types/index';
import { OrdersStackParamList } from '@navigation/types';

type Nav = NativeStackNavigationProp<OrdersStackParamList, 'OrdersList'>;

type FilterKey = 'all' | 'active' | OrderStatus;

const FILTERS: { key: FilterKey; label: string; statuses?: OrderStatus[] }[] = [
  { key: 'active', label: 'Active', statuses: ['pending', 'preparing'] },
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending', statuses: ['pending'] },
  { key: 'preparing', label: 'Preparing', statuses: ['preparing'] },
  { key: 'served', label: 'Served', statuses: ['served'] },
  { key: 'paid', label: 'Paid', statuses: ['paid'] },
];

export const OrdersScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const restaurantId = useAuthStore(selectRestaurantId);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>('active');

  const load = useCallback(async () => {
    if (!restaurantId) return;
    setError(null);
    try {
      const selected = FILTERS.find(f => f.key === filter);
      const list = await listOrders({
        restaurantId,
        statuses: selected?.statuses,
      });
      setOrders(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [restaurantId, filter]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleNewOrder = useCallback(
    async (orderRow: Order) => {
      try {
        const full = await getOrder(orderRow.id);
        if (!full) return;
        setOrders(current => {
          if (current.some(o => o.id === full.id)) return current;
          return [full, ...current];
        });
      } catch {
        // best effort; a refresh will catch it
      }
    },
    [],
  );

  const handleUpdatedOrder = useCallback((orderRow: Order) => {
    setOrders(current =>
      current.map(o => (o.id === orderRow.id ? { ...o, ...orderRow } : o)),
    );
  }, []);

  useRealtimeOrders(restaurantId, handleNewOrder, handleUpdatedOrder);

  const visibleOrders = orders;

  return (
    <SafeArea>
      <View style={styles.filterBar}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={f => f.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const active = item.key === filter;
            return (
              <Pressable
                onPress={() => setFilter(item.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  variant="label"
                  color={active ? 'textOnPrimary' : 'textSecondary'}
                  weight="semibold"
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text variant="caption" color="error">{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : visibleOrders.length === 0 ? (
        <EmptyState
          title="No orders"
          message="Orders will appear here as customers place them from their tables."
        />
      ) : (
        <FlatList
          data={visibleOrders}
          keyExtractor={o => o.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              onPress={() =>
                navigation.navigate('OrderDetail', { orderId: item.id })
              }
            />
          )}
        />
      )}
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  filterBar: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterList: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    marginHorizontal: spacing.base,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  list: {
    padding: spacing.base,
    paddingBottom: spacing.huge,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
