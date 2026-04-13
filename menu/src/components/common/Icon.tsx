import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, ColorName } from '@theme/index';

export interface IconProps {
  name: string;
  size?: number;
  color?: ColorName | string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 22, color = 'text' }) => {
  const resolved =
    typeof color === 'string' && color in colors
      ? colors[color as ColorName]
      : (color as string);
  return <MaterialIcons name={name} size={size} color={resolved} />;
};
