import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';

import {
  Button,
  Card,
  SafeArea,
  Text,
} from '@components/common';
import { StatusBadge } from '@components/orders/StatusBadge';
import { colors, radius, spacing } from '@theme/index';
import { getOrder, updateOrderStatus } from '@services/orders';
import { Order, OrderStatus } from '@app-types/index';
import { formatCurrency, formatDateTime } from '@utils/format';
import { OrdersStackParamList } from '@navigation/types';

type Route = RouteProp<OrdersStackParamList, 'OrderDetail'>;

const NEXT_ACTIONS: Partial<Record<OrderStatus, { next: OrderStatus; label: string; variant: 'primary' | 'secondary' }>> = {
  pending: { next: 'preparing', label: 'Start preparing', variant: 'primary' },
  preparing: { next: 'served', label: 'Mark as served', variant: 'primary' },
  served: { next: 'paid', label: 'Mark as paid', variant: 'primary' },
};

export const OrderDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { orderId } = route.params;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const fetched = await getOrder(orderId);
      setOrder(fetched);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (next: OrderStatus) => {
    if (!order) return;
    setUpdating(true);
    setError(null);
    try {
      const updated = await updateOrderStatus(order.id, next);
      setOrder(o => (o ? { ...o, status: updated.status } : o));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    if (!order) return;
    Alert.alert(
      'Cancel order?',
      'This cannot be undone.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel order',
          style: 'destructive',
          onPress: () => handleStatusChange('cancelled'),
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeArea>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeArea>
    );
  }

  if (!order) {
    return (
      <SafeArea padded>
        <Text variant="heading">Order not found</Text>
        {error ? <Text variant="caption" color="error">{error}</Text> : null}
      </SafeArea>
    );
  }

  const nextAction = NEXT_ACTIONS[order.status];

  return (
    <SafeArea>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card padded>
          <View style={styles.headerRow}>
            <View>
              <Text variant="caption" color="textSecondary">TABLE</Text>
              <Text variant="display">{order.table?.table_number ?? '—'}</Text>
            </View>
            <StatusBadge status={order.status} />
          </View>
          <View style={styles.metaRow}>
            <Text variant="caption" color="textSecondary">
              {formatDateTime(order.created_at)}
            </Text>
          </View>
        </Card>

        {order.customer_note ? (
          <Card padded style={styles.section}>
            <Text variant="label" color="textSecondary">CUSTOMER NOTE</Text>
            <Text variant="body" style={styles.noteText}>{order.customer_note}</Text>
          </Card>
        ) : null}

        <Text variant="label" color="textSecondary" style={styles.sectionLabel}>
          ITEMS
        </Text>
        <Card padded>
          {(order.items ?? []).map(item => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Text variant="bodyMedium">
                  {item.quantity} × {item.menu_item?.name ?? 'Item'}
                </Text>
                {item.item_note ? (
                  <Text variant="caption" color="textSecondary" style={styles.itemNote}>
                    Note: {item.item_note}
                  </Text>
                ) : null}
              </View>
              <Text variant="body">
                {formatCurrency(item.quantity * item.price_at_order)}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text variant="heading">Total</Text>
            <Text variant="heading" color="primary">{formatCurrency(order.total)}</Text>
          </View>
        </Card>

        {error ? (
          <View style={styles.errorBanner}>
            <Text variant="caption" color="error">{error}</Text>
          </View>
        ) : null}

        {nextAction ? (
          <Button
            title={nextAction.label}
            onPress={() => handleStatusChange(nextAction.next)}
            loading={updating}
            disabled={updating}
            variant={nextAction.variant}
            fullWidth
            style={styles.actionBtn}
          />
        ) : null}

        {order.status !== 'cancelled' && order.status !== 'paid' ? (
          <Button
            title="Cancel order"
            variant="ghost"
            onPress={handleCancel}
            disabled={updating}
            fullWidth
            style={styles.cancelBtn}
          />
        ) : null}
      </ScrollView>
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaRow: {
    marginTop: spacing.sm,
  },
  section: {
    marginTop: spacing.base,
  },
  sectionLabel: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  noteText: {
    marginTop: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  itemLeft: {
    flex: 1,
    marginRight: spacing.base,
  },
  itemNote: {
    marginTop: spacing.xxs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.base,
  },
  actionBtn: {
    marginTop: spacing.lg,
  },
  cancelBtn: {
    marginTop: spacing.sm,
  },
});
