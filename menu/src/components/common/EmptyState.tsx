import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@theme/index';
import { Text } from './Text';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text variant="heading" align="center">
        {title}
      </Text>
      {message ? (
        <Text
          variant="body"
          color="textSecondary"
          align="center"
          style={styles.message}
        >
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          style={styles.button}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  icon: {
    marginBottom: spacing.base,
  },
  message: {
    marginTop: spacing.sm,
    maxWidth: 320,
  },
  button: {
    marginTop: spacing.lg,
  },
});
