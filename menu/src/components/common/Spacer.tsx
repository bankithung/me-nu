import React from 'react';
import { View } from 'react-native';
import { spacing } from '@theme/index';

type Size = keyof typeof spacing;

export interface SpacerProps {
  size?: Size;
  horizontal?: boolean;
}

export const Spacer: React.FC<SpacerProps> = ({ size = 'base', horizontal = false }) => {
  const value = spacing[size];
  return <View style={horizontal ? { width: value } : { height: value }} />;
};
