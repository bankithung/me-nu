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
import { loginSchema, LoginInput } from '@utils/validation';
import { signIn } from '@services/auth';
import { toAuthErrorMessage } from '@utils/authErrors';
import { AuthStackParamList } from '@navigation/types';
import { APP_NAME, APP_TAGLINE } from '@utils/constants';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    setSubmitting(true);
    try {
      await signIn(values.email.trim(), values.password);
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
          <View style={styles.header}>
            <Text variant="display" align="center" color="primary">{APP_NAME}</Text>
            <Text variant="body" align="center" color="textSecondary" style={styles.tagline}>
              {APP_TAGLINE}
            </Text>
          </View>

          <View style={styles.form}>
            <Text variant="heading" style={styles.formTitle}>Sign in</Text>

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
                  placeholder="••••••••"
                  secureTextEntry
                  autoComplete="current-password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <Pressable
              onPress={() => navigation.navigate('ForgotPassword')}
              style={styles.forgotLink}
              accessibilityRole="link"
            >
              <Text variant="caption" color="primary" weight="semibold">
                Forgot password?
              </Text>
            </Pressable>

            {formError ? (
              <View style={styles.errorBanner}>
                <Text variant="caption" color="error">{formError}</Text>
              </View>
            ) : null}

            <Button
              title={submitting ? 'Signing in…' : 'Sign in'}
              onPress={handleSubmit(onSubmit)}
              loading={submitting}
              disabled={submitting}
              fullWidth
              style={styles.submit}
            />

            <View style={styles.footer}>
              <Text variant="body" color="textSecondary">Don't have an account? </Text>
              <Pressable onPress={() => navigation.navigate('Register')}>
                <Text variant="body" color="primary" weight="semibold">Register</Text>
              </Pressable>
            </View>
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
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  header: {
    marginBottom: spacing.xxl,
  },
  tagline: {
    marginTop: spacing.xs,
  },
  form: {
    width: '100%',
  },
  formTitle: {
    marginBottom: spacing.lg,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -spacing.sm,
    marginBottom: spacing.base,
    paddingVertical: spacing.xs,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
});
