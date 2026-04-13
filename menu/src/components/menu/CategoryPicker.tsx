import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Icon, Text } from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { Category } from '@app-types/index';

export interface CategoryPickerProps {
  categories: Category[];
  value: string | null;
  onChange: (categoryId: string | null) => void;
  label?: string;
}

export const CategoryPicker: React.FC<CategoryPickerProps> = ({
  categories,
  value,
  onChange,
  label = 'Category',
}) => {
  const [open, setOpen] = useState(false);
  const selected = categories.find(c => c.id === value) ?? null;

  return (
    <View style={styles.wrap}>
      <Text variant="label" color="textSecondary" style={styles.label}>
        {label}
      </Text>
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.trigger}
        accessibilityRole="button"
      >
        <Text variant="body" color={selected ? 'text' : 'textMuted'}>
          {selected?.name ?? 'Select a category'}
        </Text>
        <Icon name="keyboard-arrow-down" size={22} color="textSecondary" />
      </Pressable>

      <Modal
        transparent
        animationType="fade"
        visible={open}
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text variant="heading" style={styles.sheetTitle}>Choose a category</Text>
            <FlatList
              data={[{ id: '__none__', name: 'No category' } as Category, ...categories]}
              keyExtractor={c => c.id}
              renderItem={({ item }) => {
                const isNone = item.id === '__none__';
                const isSelected = isNone ? value === null : value === item.id;
                return (
                  <Pressable
                    onPress={() => {
                      onChange(isNone ? null : item.id);
                      setOpen(false);
                    }}
                    style={[styles.option, isSelected && styles.optionSelected]}
                  >
                    <Text
                      variant="body"
                      color={isSelected ? 'primary' : 'text'}
                      weight={isSelected ? 'semibold' : 'regular'}
                    >
                      {item.name}
                    </Text>
                  </Pressable>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.base,
  },
  label: {
    marginBottom: spacing.xs,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    minHeight: 48,
    paddingHorizontal: spacing.base,
    backgroundColor: colors.background,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '70%',
  },
  sheetTitle: {
    marginBottom: spacing.base,
  },
  option: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  optionSelected: {
    backgroundColor: colors.primaryLight,
  },
  sep: {
    height: 1,
    backgroundColor: colors.border,
  },
});
