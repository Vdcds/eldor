import { StyleSheet, View } from 'react-native';
import { color, radii } from '@/theme';

type Props = { progress: number; accessibilityLabel?: string };

export function ProgressBar({
  progress,
  accessibilityLabel = 'Reading progress',
}: Props) {
  const value = Math.max(0, Math.min(1, progress));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${value * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: color.border.subtle,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: color.accent.primary,
  },
});
