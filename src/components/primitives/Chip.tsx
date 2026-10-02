import { Tactile } from './Tactile';
import { StyleSheet, View, type PressableProps } from 'react-native';
import { color, layout, radii, space } from '@/theme';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  selected?: boolean;
  displayOnly?: boolean;
};

export function Chip({
  label,
  selected = false,
  displayOnly = false,
  style,
  ...rest
}: Props) {
  if (displayOnly)
    return (
      <View
        style={[
          styles.base,
          selected && styles.selected,
          typeof style === 'function' ? undefined : style,
        ]}
      >
        <AppText variant="label" tone={selected ? 'brand' : 'secondary'}>
          {label}
        </AppText>
      </View>
    );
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
      <AppText variant="label" tone={selected ? 'brand' : 'secondary'}>
        {label}
      </AppText>
    </Tactile>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: space[4],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: color.border.subtle,
    backgroundColor: color.background.surface,
  },
  selected: {
    backgroundColor: color.background.selected,
    borderColor: color.border.selected,
  },
  pressed: { opacity: 0.75 },
});
