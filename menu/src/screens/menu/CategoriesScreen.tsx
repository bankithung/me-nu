import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Button,
  Card,
  EmptyState,
  Icon,
  Input,
  SafeArea,
  Text,
} from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { useAuthStore, selectRestaurantId } from '@stores/useAuthStore';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '@services/categories';
import { Category } from '@app-types/index';
import { categorySchema, CategoryInput } from '@utils/validation';

export const CategoriesScreen: React.FC = () => {
  const restaurantId = useAuthStore(selectRestaurantId);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<Category | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '' },
  });

  const load = useCallback(async () => {
    if (!restaurantId) return;
    setError(null);
    try {
      const cats = await listCategories(restaurantId);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openCreate = () => {
    setEditing(null);
    reset({ name: '' });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    reset({ name: cat.name });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryInput) => {
    if (!restaurantId) return;
    setSubmitting(true);
    try {
      if (editing) {
        const updated = await updateCategory(editing.id, { name: values.name });
        setCategories(cs => cs.map(c => (c.id === updated.id ? updated : c)));
      } else {
        const created = await createCategory({
          restaurant_id: restaurantId,
          name: values.name,
          sort_order: categories.length,
        });
        setCategories(cs => [...cs, created]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (cat: Category) => {
    Alert.alert(
      `Delete "${cat.name}"?`,
      'Items in this category will become uncategorized.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(cat.id);
              setCategories(cs => cs.filter(c => c.id !== cat.id));
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Could not delete');
            }
          },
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

  return (
    <SafeArea>
      {error ? (
        <View style={styles.errorBanner}>
          <Text variant="caption" color="error">{error}</Text>
        </View>
      ) : null}

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          message="Group your menu into sections like Starters, Mains, Drinks."
          actionLabel="Add category"
          onAction={openCreate}
        />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={c => c.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => openEdit(item)} style={styles.row}>
              <View style={styles.rowContent}>
                <Text variant="bodyMedium">{item.name}</Text>
                <Pressable
                  onPress={() => handleDelete(item)}
                  hitSlop={10}
                  accessibilityLabel={`Delete ${item.name}`}
                >
                  <Text variant="caption" color="error" weight="semibold">
                    Delete
                  </Text>
                </Pressable>
              </View>
            </Card>
          )}
        />
      )}

      <Pressable
        onPress={openCreate}
        style={styles.fab}
        accessibilityRole="button"
        accessibilityLabel="Add category"
      >
        <Icon name="add" size={28} color="textOnPrimary" />
      </Pressable>

      <Modal
        transparent
        animationType="slide"
        visible={modalOpen}
        onRequestClose={() => setModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setModalOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text variant="heading" style={styles.sheetTitle}>
              {editing ? 'Edit category' : 'New category'}
            </Text>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Category name"
                  autoFocus
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                />
              )}
            />
            <Button
              title={submitting ? 'Saving…' : editing ? 'Save' : 'Create'}
              onPress={handleSubmit(onSubmit)}
              loading={submitting}
              disabled={submitting}
              fullWidth
            />
            <Button
              title="Cancel"
              variant="ghost"
              onPress={() => setModalOpen(false)}
              disabled={submitting}
              fullWidth
              style={styles.cancelBtn}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  list: {
    padding: spacing.base,
    paddingBottom: spacing.huge,
  },
  row: {
    marginBottom: spacing.sm,
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    marginHorizontal: spacing.base,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.sm,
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
  },
  sheetTitle: {
    marginBottom: spacing.base,
  },
  cancelBtn: {
    marginTop: spacing.xs,
  },
});
