import React, { useState } from 'react';
import {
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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Button, Input, SafeArea, Text } from '@components/common';
import { colors, spacing } from '@theme/index';
import { registerSchema, RegisterInput } from '@utils/validation';
import { signUp, signIn } from '@services/auth';
import { toAuthErrorMessage } from '@utils/authErrors';
import { AuthStackParamList } from '@navigation/types';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      restaurantName: '',
      ownerName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    setNeedsConfirmation(false);
    setSubmitting(true);
    try {
      await signUp({
        email: values.email.trim(),
        password: values.password,
        restaurantName: values.restaurantName.trim(),
        ownerName: values.ownerName.trim(),
      });
      // If email confirmation is OFF, signing in succeeds and RootNavigator auto-switches.
      // If it's ON, signIn throws "Email not confirmed" — show the user what to do.
      try {
        await signIn(values.email.trim(), values.password);
      } catch (signInErr) {
        const msg = toAuthErrorMessage(signInErr).toLowerCase();
        if (msg.includes('confirm') || msg.includes('not confirmed')) {
          setNeedsConfirmation(true);
        } else {
          setFormError(toAuthErrorMessage(signInErr));
        }
      }
    } catch (err) {
      setFormError(toAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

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
          <Text variant="display" style={styles.title}>Create account</Text>
          <Text variant="body" color="textSecondary" style={styles.subtitle}>
            Set up your restaurant in under a minute.
          </Text>

          <Controller
            control={control}
            name="restaurantName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Restaurant name"
                placeholder="e.g. Luigi's Pizzeria"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.restaurantName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="ownerName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Your name"
                placeholder="Owner or manager name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.ownerName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
                placeholder="owner@restaurant.com"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                placeholder="At least 8 characters"
                secureTextEntry
                autoComplete="new-password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirm password"
                placeholder="Re-enter password"
                secureTextEntry
                autoComplete="new-password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          {needsConfirmation ? (
            <View style={styles.successBanner}>
              <Text variant="bodyMedium" color="success">
                Account created. Check your email for a confirmation link, then sign in.
              </Text>
            </View>
          ) : null}

          {formError ? (
            <View style={styles.errorBanner}>
              <Text variant="caption" color="error">{formError}</Text>
            </View>
          ) : null}

          <Button
            title={submitting ? 'Creating account…' : 'Create account'}
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            disabled={submitting}
            fullWidth
            style={styles.submit}
          />

          <View style={styles.footer}>
            <Text variant="body" color="textSecondary">Already have an account? </Text>
            <Pressable onPress={() => navigation.goBack()}>
              <Text variant="body" color="primary" weight="semibold">Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  title: {},
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: 10,
    marginBottom: spacing.base,
  },
  successBanner: {
    backgroundColor: colors.successLight,
    padding: spacing.md,
    borderRadius: 10,
    marginBottom: spacing.base,
  },
  submit: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
});
