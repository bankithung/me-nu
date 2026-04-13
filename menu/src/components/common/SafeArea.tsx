import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { colors, spacing } from '@theme/index';

export interface SafeAreaProps {
  children: React.ReactNode;
  padded?: boolean;
  edges?: Edge[];
  backgroundColor?: string;
  style?: ViewStyle;
}

export const SafeArea: React.FC<SafeAreaProps> = ({
  children,
  padded = false,
  edges = ['top', 'bottom', 'left', 'right'],
  backgroundColor = colors.background,
  style,
}) => {
  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor }, style]}
    >
      <View style={[styles.content, padded && styles.padded]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.base,
  },
});
