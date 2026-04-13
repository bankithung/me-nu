import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';

import {
  Button,
  Input,
  LoadingOverlay,
  SafeArea,
  Text,
} from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { profileSchema, ProfileInput } from '@utils/validation';
import { useAuthStore } from '@stores/useAuthStore';
import { updateRestaurant } from '@services/restaurant';
import { uploadImage } from '@services/storage';
import { useImagePicker } from '@hooks/useImagePicker';

export const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const restaurant = useAuthStore(s => s.restaurant);
  const setRestaurant = useAuthStore(s => s.setRestaurant);
  const { pick, picking } = useImagePicker();

  const [logoUrl, setLogoUrl] = useState<string | null>(restaurant?.logo_url ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState: { errors } } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: restaurant?.name ?? '',
      address: restaurant?.address ?? '',
      phone: restaurant?.phone ?? '',
    },
  });

  const handlePickLogo = async () => {
    if (!restaurant) return;
    const picked = await pick({ source: 'library' });
    if (!picked) return;
    try {
      const url = await uploadImage(picked, `${restaurant.id}/logo`);
      setLogoUrl(url);
    } catch (err) {
      Alert.alert(
        'Upload failed',
        err instanceof Error ? err.message : 'Could not upload logo',
      );
    }
  };

  const onSubmit = async (values: ProfileInput) => {
    if (!restaurant) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const updated = await updateRestaurant(restaurant.id, {
        name: values.name,
        address: values.address || null,
        phone: values.phone || null,
        logo_url: logoUrl,
      });
      setRestaurant(updated);
      navigation.goBack();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save changes');
    } finally {
      setSubmitting(false);
    }
  };

  if (!restaurant) {
    return (
      <SafeArea padded>
        <Text variant="heading">No restaurant</Text>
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
          <View style={styles.logoSection}>
            <Pressable onPress={handlePickLogo} style={styles.logoWrap}>
              {logoUrl ? (
                <Image source={{ uri: logoUrl }} style={styles.logo} />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Text variant="caption" color="textMuted">Add logo</Text>
                </View>
              )}
            </Pressable>
            <Text variant="caption" color="textSecondary" align="center" style={styles.logoHint}>
              Tap to {logoUrl ? 'change' : 'upload'} logo
            </Text>
          </View>

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Restaurant name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Address"
                placeholder="Street, city"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.address?.message}
                multiline
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Phone"
                placeholder="+1 555 123 4567"
                keyboardType="phone-pad"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
              />
            )}
          />

          {formError ? (
            <View style={styles.errorBanner}>
              <Text variant="caption" color="error">{formError}</Text>
            </View>
          ) : null}

          <Button
            title={submitting ? 'Saving…' : 'Save changes'}
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            disabled={submitting || picking}
            fullWidth
            style={styles.submit}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={picking} message="Uploading logo…" />
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    borderRadius: 60,
  },
  logoHint: {
    marginTop: spacing.sm,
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
});
