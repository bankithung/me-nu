import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Card, Icon, SafeArea, Text } from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { useAuthStore } from '@stores/useAuthStore';
import { signOut } from '@services/auth';
import { SettingsStackParamList } from '@navigation/types';
import { APP_NAME } from '@utils/constants';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'Settings'>;

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const restaurant = useAuthStore(s => s.restaurant);
  const session = useAuthStore(s => s.session);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = () => {
    Alert.alert(
      'Sign out?',
      'You will need to log back in to manage orders.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: async () => {
            setSigningOut(true);
            try {
              await signOut();
            } catch (err) {
              Alert.alert(
                'Sign-out failed',
                err instanceof Error ? err.message : 'Please try again.',
              );
              setSigningOut(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeArea>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card padded style={styles.profileCard}>
          <Text variant="caption" color="textSecondary">RESTAURANT</Text>
          <Text variant="heading" numberOfLines={1} style={styles.restaurantName}>
            {restaurant?.name ?? '—'}
          </Text>
          {session?.user.email ? (
            <Text variant="caption" color="textSecondary">
              {session.user.email}
            </Text>
          ) : null}
        </Card>

        <MenuRow
          label="Edit profile"
          hint="Name, address, logo"
          onPress={() => navigation.navigate('EditProfile')}
        />

        <View style={styles.divider} />

        <Pressable
          onPress={handleSignOut}
          disabled={signingOut}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        >
          <Text variant="bodyMedium" color="error">
            {signingOut ? 'Signing out…' : 'Sign out'}
          </Text>
        </Pressable>

        <Text variant="caption" color="textMuted" align="center" style={styles.version}>
          {APP_NAME} v1.0.0
        </Text>
      </ScrollView>
    </SafeArea>
  );
};

interface MenuRowProps {
  label: string;
  hint?: string;
  onPress: () => void;
}

const MenuRow: React.FC<MenuRowProps> = ({ label, hint, onPress }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
  >
    <View style={{ flex: 1 }}>
      <Text variant="bodyMedium">{label}</Text>
      {hint ? (
        <Text variant="caption" color="textSecondary" style={styles.hint}>
          {hint}
        </Text>
      ) : null}
    </View>
    <Icon name="chevron-right" size={22} color="textMuted" />
  </Pressable>
);

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.base,
    paddingBottom: spacing.huge,
  },
  profileCard: {
    marginBottom: spacing.lg,
  },
  restaurantName: {
    marginVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  rowPressed: {
    opacity: 0.7,
  },
  hint: {
    marginTop: spacing.xxs,
  },
  divider: {
    height: spacing.base,
  },
  version: {
    marginTop: spacing.xxl,
  },
});
