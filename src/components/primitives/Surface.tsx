import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { color, radii, shadow } from '@/theme';

type Props = ViewProps & {
  children: ReactNode;
  variant?: 'flat' | 'outlined' | 'raised' | 'floating' | 'reader';
};

export function Surface({ children, variant = 'flat', style, ...rest }: Props) {
  return (
    <View {...rest} style={[styles.base, styles[variant], style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.md },
  flat: { backgroundColor: color.background.surface },
  outlined: {
    backgroundColor: color.background.surface,
    borderColor: color.border.subtle,
    borderWidth: 1,
  },
  raised: { backgroundColor: color.background.surface, ...shadow.sm },
  floating: { backgroundColor: color.background.surface, ...shadow.floating },
  reader: { backgroundColor: color.reader.surface },
});
