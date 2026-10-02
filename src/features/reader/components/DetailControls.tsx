import { Maximize, X } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/primitives';
import { color, radii, space } from '@/theme';
import { ReaderAction } from './ReaderControls';

export function DetailControls({
  exit,
  reset,
}: {
  exit: () => void;
  reset: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { bottom: Math.max(insets.bottom, space[3]) }]}>
      <ReaderAction icon={X} label="Exit focus" onPress={exit} />
      <View style={styles.copy}>
        <AppText variant="label" tone="reader">
          Tap a bubble or detail
        </AppText>
        <AppText variant="metadata" tone="reader">
          Pinch to resize · drag to explore
        </AppText>
      </View>
      <ReaderAction icon={Maximize} label="Whole page" onPress={reset} />
    </View>
  );
}
const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: space[3],
    right: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    padding: space[2],
    borderRadius: radii.sm,
    backgroundColor: color.reader.surface,
    borderWidth: 1,
    borderColor: color.border.subtle,
  },
  copy: { flex: 1, gap: space[1], alignItems: 'center' },
});
