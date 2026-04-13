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

import { Button, Input, SafeArea, Text } from '@components/common';
import { colors, spacing } from '@theme/index';
import { forgotPasswordSchema, ForgotPasswordInput } from '@utils/validation';
import { resetPassword } from '@services/auth';
import { toAuthErrorMessage } from '@utils/authErrors';

export const ForgotPasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setFormError(null);
    setSubmitting(true);
    try {
      await resetPassword(values.email.trim());
      setSent(true);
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
          <Text variant="display" style={styles.title}>Reset password</Text>
          <Text variant="body" color="textSecondary" style={styles.subtitle}>
            Enter your email and we'll send you a reset link.
          </Text>

          {sent ? (
            <View style={styles.successBanner}>
              <Text variant="bodyMedium" color="success">
                Check your email for the reset link.
              </Text>
            </View>
          ) : (
            <>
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

              {formError ? (
                <View style={styles.errorBanner}>
                  <Text variant="caption" color="error">{formError}</Text>
                </View>
              ) : null}

              <Button
                title={submitting ? 'Sending…' : 'Send reset link'}
                onPress={handleSubmit(onSubmit)}
                loading={submitting}
                disabled={submitting}
                fullWidth
                style={styles.submit}
              />
            </>
          )}

          <Pressable onPress={() => navigation.goBack()} style={styles.backLink}>
            <Text variant="body" color="primary" weight="semibold" align="center">
              Back to sign in
            </Text>
          </Pressable>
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
  successBanner: {
    backgroundColor: colors.successLight,
    padding: spacing.base,
    borderRadius: 10,
    marginBottom: spacing.base,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: 10,
    marginBottom: spacing.base,
  },
  submit: {
    marginTop: spacing.sm,
  },
  backLink: {
    marginTop: spacing.xl,
    paddingVertical: spacing.sm,
  },
});
