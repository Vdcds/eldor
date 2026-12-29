import { useEffect } from 'react';
import { Maximize, X } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/primitives';
import { color, motion, radii, space } from '@/theme';
import { ReaderAction } from './ReaderControls';

export function DetailControls({
  exit,
  reset,
}: {
  exit: () => void;
  reset: () => void;
}) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withTiming(1, {
        duration: motion.fade,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [progress]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 16 }],
  }));

  return (
    <Animated.View
      style={[
        styles.bar,
        { bottom: Math.max(insets.bottom, space[3]) },
        animated,
      ]}
    >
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
    </Animated.View>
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
