import { ChevronLeft, ChevronRight, Maximize, X } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/primitives';
import { color, radii, space } from '@/theme';
import { ReaderAction } from './ReaderControls';

export function ArtworkControls({
  index,
  count,
  go,
  exit,
  fitWidth,
  toggleFit,
}: {
  index: number;
  count: number;
  go: (index: number) => void;
  exit: () => void;
  fitWidth: boolean;
  toggleFit: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        {
          bottom: Math.max(insets.bottom, space[2]),
          left: Math.max(insets.left, space[2]),
          right: Math.max(insets.right, space[2]),
        },
      ]}
    >
      <ReaderAction icon={X} label="Exit artwork" onPress={exit} />
      <ReaderAction
        icon={Maximize}
        label={fitWidth ? 'Fit page' : 'Fit width'}
        onPress={toggleFit}
      />
      <View style={styles.position}>
        <AppText variant="metadata" tone="reader">
          {index + 1} / {count}
        </AppText>
      </View>
      <ReaderAction
        icon={ChevronLeft}
        label="Previous"
        disabled={index === 0}
        onPress={() => go(index - 1)}
      />
      <ReaderAction
        icon={ChevronRight}
        label="Next"
        disabled={index >= count - 1}
        onPress={() => go(index + 1)}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.reader.surface,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: color.border.subtle,
    padding: space[1],
    alignSelf: 'center',
  },
  position: { flex: 1, alignItems: 'center' },
});
