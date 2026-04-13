import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet, TextStyle } from 'react-native';
import { colors, typography, ColorName } from '@theme/index';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyMedium' | 'caption' | 'label';

export interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: ColorName;
  weight?: keyof typeof typography.weight;
  align?: TextStyle['textAlign'];
}

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  color = 'text',
  weight,
  align,
  style,
  children,
  ...rest
}) => {
  const variantStyle = styles[variant];
  const colorStyle = { color: colors[color] };
  const weightStyle = weight ? { fontWeight: typography.weight[weight] } : undefined;
  const alignStyle = align ? { textAlign: align } : undefined;

  return (
    <RNText
      style={[variantStyle, colorStyle, weightStyle, alignStyle, style]}
      {...rest}
    >
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  display: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.xxxl,
    fontWeight: typography.weight.bold,
    lineHeight: typography.size.xxxl * typography.lineHeight.tight,
  },
  title: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
    lineHeight: typography.size.xxl * typography.lineHeight.tight,
  },
  heading: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.xl,
    fontWeight: typography.weight.semibold,
    lineHeight: typography.size.xl * typography.lineHeight.tight,
  },
  body: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.base,
    fontWeight: typography.weight.regular,
    lineHeight: typography.size.base * typography.lineHeight.normal,
  },
  bodyMedium: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.base,
    fontWeight: typography.weight.medium,
    lineHeight: typography.size.base * typography.lineHeight.normal,
  },
  caption: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.regular,
    lineHeight: typography.size.sm * typography.lineHeight.normal,
  },
  label: {
    fontFamily: typography.fontFamily,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    lineHeight: typography.size.sm * typography.lineHeight.tight,
  },
});
