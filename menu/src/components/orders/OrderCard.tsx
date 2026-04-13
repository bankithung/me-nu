import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text } from '@components/common';
import { StatusBadge } from './StatusBadge';
import { colors, spacing } from '@theme/index';
import { Order } from '@app-types/index';
import { formatCurrency, formatRelative } from '@utils/format';

export interface OrderCardProps {
  order: Order;
  onPress?: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => {
  const itemCount = order.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.tableInfo}>
          <Text variant="caption" color="textSecondary">TABLE</Text>
          <Text variant="heading">{order.table?.table_number ?? '—'}</Text>
        </View>
        <StatusBadge status={order.status} />
      </View>
      <View style={styles.divider} />
      <View style={styles.bottomRow}>
        <Text variant="body" color="textSecondary">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatRelative(order.created_at)}
        </Text>
        <Text variant="bodyMedium" color="primary">
          {formatCurrency(order.total)}
        </Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tableInfo: {},
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
