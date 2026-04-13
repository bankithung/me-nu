import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { OrderStatus } from '@app-types/index';

const STATUS_COLOR: Record<OrderStatus, keyof typeof colors> = {
  pending: 'statusPending',
  preparing: 'statusPreparing',
  served: 'statusServed',
  paid: 'statusPaid',
  cancelled: 'statusCancelled',
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  preparing: 'Preparing',
  served: 'Served',
  paid: 'Paid',
  cancelled: 'Cancelled',
};

export interface StatusBadgeProps {
  status: OrderStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const color = colors[STATUS_COLOR[status]];
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text variant="label" style={[styles.label, { color }]}>
        {STATUS_LABEL[status]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.xs,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
});
