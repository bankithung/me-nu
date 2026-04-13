import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Button,
  Icon,
  Input,
  LoadingOverlay,
  SafeArea,
  Text,
} from '@components/common';
import { CategoryPicker } from '@components/menu/CategoryPicker';
import { colors, radius, spacing } from '@theme/index';
import { MAX_IMAGES_PER_ITEM } from '@utils/constants';
import { menuItemSchema, MenuItemInput } from '@utils/validation';
import { useAuthStore, selectRestaurantId } from '@stores/useAuthStore';
import { listCategories } from '@services/categories';
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItem,
  updateMenuItem,
} from '@services/menu';
import { deleteImage, uploadImage } from '@services/storage';
import { Category } from '@app-types/index';
import { MenuStackParamList } from '@navigation/types';
import { useImagePicker } from '@hooks/useImagePicker';

type Nav = NativeStackNavigationProp<MenuStackParamList, 'MenuItemForm'>;
type Route = RouteProp<MenuStackParamList, 'MenuItemForm'>;

export const MenuItemFormScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const itemId = route.params?.itemId;
  const isEditing = !!itemId;
  const restaurantId = useAuthStore(selectRestaurantId);
  const { pick, picking } = useImagePicker();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<MenuItemInput>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      category_id: null,
      available: true,
      images: [],
    },
  });

  const images = watch('images');

  useEffect(() => {
    if (!restaurantId) return;
    const run = async () => {
      try {
        const cats = await listCategories(restaurantId);
        setCategories(cats);
        if (itemId) {
          const existing = await getMenuItem(itemId);
          if (existing) {
            reset({
              name: existing.name,
              description: existing.description ?? '',
              price: existing.price,
              category_id: existing.category_id,
              available: existing.available,
              images: existing.images ?? [],
            });
          }
        }
      } catch (err) {
        setFormError(err instanceof Error ? err.message : 'Failed to load item');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [restaurantId, itemId, reset]);

  const handlePickImage = async (source: 'camera' | 'library') => {
    if (!restaurantId) return;
    if (images.length >= MAX_IMAGES_PER_ITEM) {
      Alert.alert('Limit reached', `You can only add up to ${MAX_IMAGES_PER_ITEM} images.`);
      return;
    }
    const picked = await pick({ source });
    if (!picked) return;
    try {
      const url = await uploadImage(picked, `${restaurantId}/menu`);
      setValue('images', [...images, url], { shouldValidate: true });
    } catch (err) {
      Alert.alert(
        'Upload failed',
        err instanceof Error ? err.message : 'Could not upload image',
      );
    }
  };

  const handleRemoveImage = (url: string) => {
    setValue(
      'images',
      images.filter(u => u !== url),
      { shouldValidate: true },
    );
    deleteImage(url).catch(() => {
      /* best-effort cleanup */
    });
  };

  const onSubmit = async (values: MenuItemInput) => {
    if (!restaurantId) return;
    setFormError(null);
    setSubmitting(true);
    try {
      if (isEditing && itemId) {
        await updateMenuItem(itemId, {
          name: values.name,
          description: values.description || null,
          price: values.price,
          category_id: values.category_id ?? null,
          available: values.available,
          images: values.images,
        });
      } else {
        await createMenuItem({
          restaurant_id: restaurantId,
          category_id: values.category_id ?? null,
          name: values.name,
          description: values.description || null,
          price: values.price,
          available: values.available,
          images: values.images,
          sort_order: 0,
        });
      }
      navigation.goBack();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!itemId) return;
    Alert.alert(
      'Delete item?',
      'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteMenuItem(itemId);
              navigation.goBack();
            } catch (err) {
              setFormError(
                err instanceof Error ? err.message : 'Could not delete item',
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeArea>
        <LoadingOverlay visible />
      </SafeArea>
    );
  }

  return (
    <SafeArea>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Name"
                placeholder="e.g. Margherita Pizza"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Description"
                placeholder="Describe the dish (optional)"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.description?.message}
                multiline
                numberOfLines={3}
                style={styles.multiline}
              />
            )}
          />

          <Controller
            control={control}
            name="price"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Price"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={String(value ?? 0)}
                onChangeText={t => onChange(parseFloat(t.replace(',', '.')) || 0)}
                onBlur={onBlur}
                error={errors.price?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="category_id"
            render={({ field: { onChange, value } }) => (
              <CategoryPicker
                categories={categories}
                value={value ?? null}
                onChange={onChange}
              />
            )}
          />

          <View style={styles.imagesSection}>
            <Text variant="label" color="textSecondary" style={styles.sectionLabel}>
              IMAGES ({images.length}/{MAX_IMAGES_PER_ITEM})
            </Text>
            <View style={styles.imageGrid}>
              {images.map(url => (
                <View key={url} style={styles.imageItem}>
                  <Image source={{ uri: url }} style={styles.thumbnail} />
                  <Pressable
                    onPress={() => handleRemoveImage(url)}
                    style={styles.removeBtn}
                    accessibilityLabel="Remove image"
                  >
                    <Icon name="close" size={14} color="#fff" />
                  </Pressable>
                </View>
              ))}
              {images.length < MAX_IMAGES_PER_ITEM ? (
                <View style={styles.addButtons}>
                  <Button
                    title="Camera"
                    variant="outline"
                    size="sm"
                    leftIcon={<Icon name="photo-camera" size={18} color="primary" />}
                    onPress={() => handlePickImage('camera')}
                    disabled={picking}
                  />
                  <View style={{ height: spacing.sm }} />
                  <Button
                    title="Gallery"
                    variant="outline"
                    size="sm"
                    leftIcon={<Icon name="photo-library" size={18} color="primary" />}
                    onPress={() => handlePickImage('library')}
                    disabled={picking}
                  />
                </View>
              ) : null}
            </View>
            {errors.images?.message ? (
              <Text variant="caption" color="error" style={styles.imageError}>
                {errors.images.message}
              </Text>
            ) : null}
          </View>

          <Controller
            control={control}
            name="available"
            render={({ field: { onChange, value } }) => (
              <View style={styles.availableRow}>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyMedium">Available</Text>
                  <Text variant="caption" color="textSecondary">
                    Customers can order this item
                  </Text>
                </View>
                <Switch
                  value={value}
                  onValueChange={onChange}
                  trackColor={{ false: colors.borderStrong, true: colors.primary }}
                  thumbColor={colors.background}
                />
              </View>
            )}
          />

          {formError ? (
            <View style={styles.errorBanner}>
              <Text variant="caption" color="error">{formError}</Text>
            </View>
          ) : null}

          <Button
            title={
              submitting
                ? 'Saving…'
                : isEditing
                ? 'Save changes'
                : 'Create item'
            }
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            disabled={submitting || picking}
            fullWidth
            style={styles.submit}
          />

          {isEditing ? (
            <Button
              title="Delete item"
              variant="ghost"
              onPress={handleDelete}
              disabled={deleting}
              fullWidth
              style={styles.deleteBtn}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={picking || deleting} message={picking ? 'Uploading…' : 'Deleting…'} />
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  multiline: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  imagesSection: {
    marginBottom: spacing.base,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  imageItem: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtons: {
    width: 120,
    justifyContent: 'center',
  },
  imageError: {
    marginTop: spacing.xs,
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    marginVertical: spacing.base,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.base,
  },
  submit: {
    marginTop: spacing.base,
  },
  deleteBtn: {
    marginTop: spacing.sm,
  },
});
