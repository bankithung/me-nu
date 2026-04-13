import React from 'react';
import { Image, StyleSheet, Switch, View } from 'react-native';
import { Card, Text } from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { MenuItem } from '@app-types/index';
import { formatCurrency, truncate } from '@utils/format';

export interface MenuItemCardProps {
  item: MenuItem;
  onPress?: () => void;
  onToggleAvailable?: (next: boolean) => void;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  item,
  onPress,
  onToggleAvailable,
}) => {
  const firstImage = item.images?.[0];

  return (
    <Card onPress={onPress} padded={false} style={styles.card}>
      <View style={styles.row}>
        <View style={styles.imageWrap}>
          {firstImage ? (
            <Image source={{ uri: firstImage }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text variant="caption" color="textMuted">No image</Text>
            </View>
          )}
        </View>
        <View style={styles.info}>
          <Text variant="bodyMedium" numberOfLines={1}>{item.name}</Text>
          {item.description ? (
            <Text variant="caption" color="textSecondary" numberOfLines={2} style={styles.desc}>
              {truncate(item.description, 120)}
            </Text>
          ) : null}
          <View style={styles.meta}>
            <Text variant="label" color="primary">
              {formatCurrency(item.price)}
            </Text>
            {onToggleAvailable ? (
              <Switch
                value={item.available}
                onValueChange={onToggleAvailable}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor={colors.background}
              />
            ) : (
              <Text variant="caption" color={item.available ? 'success' : 'textMuted'}>
                {item.available ? 'Available' : 'Hidden'}
              </Text>
            )}
          </View>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
  },
  imageWrap: {
    width: 96,
    height: 96,
    borderTopLeftRadius: radius.lg,
    borderBottomLeftRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    justifyContent: 'space-between',
  },
  desc: {
    marginTop: spacing.xxs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
});
