import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Maximize, X } from 'lucide-react-native';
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

export function ArtworkControls({
  visible = true,
  index,
  count,
  go,
  exit,
  fitWidth,
  toggleFit,
  rtl = false,
}: {
  visible?: boolean;
  index: number;
  count: number;
  go: (index: number) => void;
  exit: () => void;
  fitWidth: boolean;
  toggleFit: () => void;
  rtl?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    progress.set(
      withTiming(visible ? 1 : 0, {
        duration: motion.fade,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [progress, visible]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 16 }],
  }));

  const leftDisabled = rtl ? index >= count - 1 : index === 0;
  const rightDisabled = rtl ? index === 0 : index >= count - 1;

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        styles.bar,
        {
          bottom: Math.max(insets.bottom, space[2]),
          left: Math.max(insets.left, space[2]),
          right: Math.max(insets.right, space[2]),
        },
        animated,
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
          {rtl ? ' · RTL' : ''}
        </AppText>
      </View>
      <ReaderAction
        icon={ChevronLeft}
        label={rtl ? 'Next' : 'Previous'}
        disabled={leftDisabled}
        onPress={() => go(rtl ? index + 1 : index - 1)}
      />
      <ReaderAction
        icon={ChevronRight}
        label={rtl ? 'Previous' : 'Next'}
        disabled={rightDisabled}
        onPress={() => go(rtl ? index - 1 : index + 1)}
      />
    </Animated.View>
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
