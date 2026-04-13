import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { Card, SafeArea, Text } from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { useAuthStore, selectRestaurantId } from '@stores/useAuthStore';
import { DashboardStats, getDashboardStats } from '@services/restaurant';
import { formatCurrency } from '@utils/format';

export const DashboardScreen: React.FC = () => {
  const restaurantId = useAuthStore(selectRestaurantId);
  const restaurant = useAuthStore(s => s.restaurant);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const s = await getDashboardStats(restaurantId);
      setStats(s);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stats');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [restaurantId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <SafeArea>
      <ScrollView
        contentContainerStyle={styles.scroll}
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
      >
        <View style={styles.header}>
          <Text variant="caption" color="textSecondary">WELCOME BACK</Text>
          <Text variant="title" numberOfLines={1}>
            {restaurant?.name ?? 'Your restaurant'}
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text variant="caption" color="error">{error}</Text>
          </View>
        ) : null}

        {loading && !stats ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <StatCard
                label="Today's orders"
                value={String(stats?.todayOrdersCount ?? 0)}
                accent="primary"
              />
              <StatCard
                label="Today's revenue"
                value={formatCurrency(stats?.todayRevenue ?? 0)}
                accent="success"
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                label="Active orders"
                value={String(stats?.activeOrdersCount ?? 0)}
                accent="warning"
              />
              <StatCard
                label="Tables"
                value={String(stats?.tablesCount ?? 0)}
                accent="info"
              />
            </View>
          </>
        )}
      </ScrollView>
    </SafeArea>
  );
};

interface StatCardProps {
  label: string;
  value: string;
  accent: 'primary' | 'success' | 'warning' | 'info';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, accent }) => (
  <Card style={styles.statCard}>
    <View style={[styles.accentBar, { backgroundColor: colors[accent] }]} />
    <Text variant="caption" color="textSecondary">{label}</Text>
    <Text variant="title" style={styles.statValue}>{value}</Text>
  </Card>
);

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.base,
    paddingBottom: spacing.huge,
  },
  header: {
    marginBottom: spacing.lg,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.base,
  },
  loading: {
    paddingVertical: spacing.huge,
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statCard: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  statValue: {
    marginTop: spacing.xxs,
  },
});
