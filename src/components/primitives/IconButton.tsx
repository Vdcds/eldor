import { Tactile } from './Tactile';
import { StyleSheet, type PressableProps } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { color, layout, radii } from '@/theme';

type Props = Omit<PressableProps, 'children'> & {
  icon: LucideIcon;
  label: string;
  selected?: boolean;
};

export function IconButton({
  icon: Icon,
  label,
  selected = false,
  style,
  ...rest
}: Props) {
  return (
    <Tactile
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      {...rest}
      style={(state) => [
        styles.base,
        selected && styles.selected,
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <Icon
        size={22}
        color={selected ? color.text.onAccent : color.text.primary}
        strokeWidth={1.8}
      />
    </Tactile>
  );
}

const styles = StyleSheet.create({
  base: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
  },
  selected: { backgroundColor: color.accent.primary },
  pressed: { opacity: 0.65 },
});
