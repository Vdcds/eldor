import { Tactile } from './Tactile';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View,
  type PressableProps,
} from 'react-native';
import { color, layout, radii, space } from '@/theme';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'goldAccent' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function AppButton({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  leading,
  trailing,
  disabled,
  style,
  ...rest
}: Props) {
  const inactive = Boolean(disabled || loading);
  const inverse =
    variant === 'primary' || variant === 'danger' || variant === 'goldAccent';
  return (
    <Tactile
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      {...rest}
      style={(state) => [
        styles.base,
        styles[size],
        styles[variant],
        state.pressed && styles.pressed,
        inactive && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={inverse ? color.text.onAccent : color.accent.primary}
        />
      ) : (
        <View style={styles.contents}>
          {leading}
          <AppText variant="button" tone={inverse ? 'onAccent' : 'brand'}>
            {label}
          </AppText>
          {trailing}
        </View>
      )}
    </Tactile>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.lg,
    paddingHorizontal: space[5],
    minHeight: layout.minTouchTarget,
  },
  sm: { height: layout.minTouchTarget },
  md: { height: layout.primaryButtonHeight },
  lg: { height: layout.primaryButtonHeight + space[2] },
  primary: {
    backgroundColor: color.accent.primary,
    borderWidth: 1,
    borderColor: color.accent.primary,
  },
  secondary: {
    backgroundColor: color.background.surface,
    borderColor: color.border.subtle,
    borderWidth: 1,
  },
  ghost: { backgroundColor: color.transparent },
  goldAccent: { backgroundColor: color.accent.gold },
  danger: { backgroundColor: color.status.error },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.45 },
  contents: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
});
