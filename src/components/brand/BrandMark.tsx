import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AppText } from '@/components/primitives';
import { color, space } from '@/theme';

type Props = { compact?: boolean; light?: boolean };

export function BrandMark({ compact = false, light = false }: Props) {
  return (
    <View style={[styles.row, compact && styles.compact]}>
      <Svg
        width={compact ? 27 : 42}
        height={compact ? 35 : 54}
        viewBox="0 0 42 54"
      >
        <Path
          d="M4 48C6 25 17 8 38 2c1 22-8 38-29 43 9-9 18-17 27-29C20 28 11 38 4 52"
          fill={color.accent.gold}
        />
      </Svg>
      <AppText
        variant={compact ? 'h2' : 'brand'}
        tone={light ? 'inverse' : 'brand'}
      >
        Eldor
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  compact: { gap: space[1] },
});
