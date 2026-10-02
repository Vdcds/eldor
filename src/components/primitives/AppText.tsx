import type { ReactNode } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { color, typeScale } from '@/theme';

export type TextVariant = keyof typeof typeScale;

type Props = TextProps & {
  children: ReactNode;
  variant?: TextVariant;
  tone?:
    | 'primary'
    | 'secondary'
    | 'brand'
    | 'inverse'
    | 'reader'
    | 'onAccent'
    | 'paper'
    | 'paperSecondary';
};

export function AppText({
  children,
  variant = 'body',
  tone = 'primary',
  style,
  ...rest
}: Props) {
  const type = typeScale[variant];
  return (
    <Text
      allowFontScaling
      {...rest}
      style={[
        styles.base,
        styles[tone],
        {
          fontFamily: type.family,
          fontSize: type.size,
          lineHeight: type.lineHeight,
        },
        variant === 'eyebrow' && styles.eyebrow,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: { includeFontPadding: false },
  primary: { color: color.text.primary },
  secondary: { color: color.text.secondary },
  brand: { color: color.text.brand },
  inverse: { color: color.text.inverse },
  onAccent: { color: color.text.onAccent },
  paper: { color: color.text.paper },
  paperSecondary: { color: color.text.paperSecondary },
  reader: { color: color.text.reader },
  eyebrow: { letterSpacing: 0.3 },
});
