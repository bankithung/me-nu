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

import { EmptyState, Icon, SafeArea, Text } from '@components/common';
import { MenuItemCard } from '@components/menu/MenuItemCard';
import { colors, radius, spacing } from '@theme/index';
import { useAuthStore, selectRestaurantId } from '@stores/useAuthStore';
import { listMenuItems, toggleMenuItemAvailable } from '@services/menu';
import { listCategories } from '@services/categories';
import { MenuItem, Category } from '@app-types/index';
import { MenuStackParamList } from '@navigation/types';

type Nav = NativeStackNavigationProp<MenuStackParamList, 'MenuList'>;

interface Section {
  category: Category | null;
  items: MenuItem[];
}

const buildSections = (items: MenuItem[], categories: Category[]): Section[] => {
  const map = new Map<string, Section>();
  for (const c of categories) {
    map.set(c.id, { category: c, items: [] });
  }
  map.set('__uncat__', { category: null, items: [] });
  for (const item of items) {
    const key = item.category_id ?? '__uncat__';
    (map.get(key) ?? map.get('__uncat__'))!.items.push(item);
  }
  return Array.from(map.values()).filter(s => s.items.length > 0);
};

export const MenuScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const restaurantId = useAuthStore(selectRestaurantId);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!restaurantId) return;
    setError(null);
    try {
      const [fetchedItems, fetchedCategories] = await Promise.all([
        listMenuItems(restaurantId),
        listCategories(restaurantId),
      ]);
      setItems(fetchedItems);
      setCategories(fetchedCategories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load menu');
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

  const handleToggle = async (item: MenuItem, next: boolean) => {
    setItems(current =>
      current.map(it => (it.id === item.id ? { ...it, available: next } : it)),
    );
    try {
      await toggleMenuItemAvailable(item.id, next);
    } catch (err) {
      setItems(current =>
        current.map(it =>
          it.id === item.id ? { ...it, available: !next } : it,
        ),
      );
      setError(err instanceof Error ? err.message : 'Could not update item');
    }
  };

  const sections = buildSections(items, categories);

  if (loading) {
    return (
      <SafeArea>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeArea>
    );
  }

  return (
    <SafeArea>
      <View style={styles.header}>
        <Text variant="heading">Menu</Text>
        <Pressable
          onPress={() => navigation.navigate('Categories')}
          style={styles.headerLink}
        >
          <Text variant="body" color="primary" weight="semibold">Categories</Text>
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text variant="caption" color="error">{error}</Text>
        </View>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="No menu items yet"
          message="Add your first dish to get started."
          actionLabel="Add item"
          onAction={() => navigation.navigate('MenuItemForm', {})}
        />
      ) : (
        <FlatList
          data={sections}
          keyExtractor={s => s.category?.id ?? '__uncat__'}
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
          renderItem={({ item: section }) => (
            <View style={styles.section}>
              <Text
                variant="label"
                color="textSecondary"
                style={styles.sectionTitle}
              >
                {(section.category?.name ?? 'Uncategorized').toUpperCase()}
              </Text>
              {section.items.map(mi => (
                <MenuItemCard
                  key={mi.id}
                  item={mi}
                  onPress={() => navigation.navigate('MenuItemForm', { itemId: mi.id })}
                  onToggleAvailable={next => handleToggle(mi, next)}
                />
              ))}
            </View>
          )}
        />
      )}

      <Pressable
        onPress={() => navigation.navigate('MenuItemForm', {})}
        style={styles.fab}
        accessibilityRole="button"
        accessibilityLabel="Add menu item"
      >
        <Icon name="add" size={28} color="textOnPrimary" />
      </Pressable>
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
  },
  headerLink: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    marginHorizontal: spacing.base,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.huge,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});
