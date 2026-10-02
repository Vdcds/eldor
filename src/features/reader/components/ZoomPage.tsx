import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
  ReduceMotion,
} from 'react-native-reanimated';
import { containedRect } from '@/reader/engine/geometry';
import { detailFocusTransform } from '@/reader/engine/detailFocus';
import { pageFitTransform } from '@/reader/engine/pageFit';
import { motion } from '@/theme';

type Props = {
  uri: string;
  onTap: () => void;
  onSwipe: (delta: number) => void;
  fitWidth?: boolean;
  detailMode?: boolean;
  resetToken?: number;
};
export function ZoomPage({
  uri,
  onTap,
  onSwipe,
  fitWidth = false,
  detailMode = false,
  resetToken = 0,
}: Props) {
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [imageSize, setImageSize] = useState({ width: 1, height: 1 });
  const scale = useSharedValue(1),
    baseScale = useSharedValue(1),
    x = useSharedValue(0),
    y = useSharedValue(0),
    baseX = useSharedValue(0),
    baseY = useSharedValue(0);
  const rect = useMemo(
    () =>
      containedRect(size.width, size.height, imageSize.width, imageSize.height),
    [size.width, size.height, imageSize.width, imageSize.height],
  );
  useEffect(() => {
    const next = pageFitTransform(rect, size.width, size.height, fitWidth);
    scale.set(
      withTiming(next.scale, {
        duration: motion.sheet,
        reduceMotion: ReduceMotion.System,
      }),
    );
    x.set(
      withTiming(next.x, {
        duration: motion.sheet,
        reduceMotion: ReduceMotion.System,
      }),
    );
    y.set(
      withTiming(next.y, {
        duration: motion.sheet,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [uri, fitWidth, resetToken, rect, size.width, size.height, scale, x, y]);
  const animated = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { scale: scale.get() },
    ],
  }));
  const pinch = Gesture.Pinch()
    .onStart(() => {
      baseScale.set(scale.get());
    })
    .onUpdate((event) => {
      scale.set(Math.max(1, Math.min(5, baseScale.get() * event.scale)));
    })
    .onEnd(() => {
      if (scale.get() < 1.05) {
        scale.set(withTiming(1));
        x.set(withTiming(0));
        y.set(withTiming(0));
      }
    });
  const pan = Gesture.Pan()
    .minDistance(12)
    .onStart(() => {
      baseX.set(x.get());
      baseY.set(y.get());
    })
    .onUpdate((event) => {
      if (scale.get() > 1.05) {
        const maxX = Math.max(0, (rect.width * scale.get() - size.width) / 2),
          maxY = Math.max(0, (rect.height * scale.get() - size.height) / 2);
        x.set(
          Math.max(-maxX, Math.min(maxX, baseX.get() + event.translationX)),
        );
        y.set(
          Math.max(-maxY, Math.min(maxY, baseY.get() + event.translationY)),
        );
      }
    })
    .onEnd((event) => {
      if (
        scale.get() <= 1.05 &&
        Math.abs(event.translationX) > 45 &&
        Math.abs(event.translationX) > Math.abs(event.translationY)
      )
        runOnJS(onSwipe)(event.translationX < 0 ? 1 : -1);
    });
  const double = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((event, success) => {
      if (!success) return;
      const next =
        scale.get() > 1.1
          ? pageFitTransform(rect, size.width, size.height, fitWidth)
          : detailFocusTransform(event, size, rect, 2.5);
      scale.set(
        withTiming(next.scale, {
          duration: motion.sheet,
          reduceMotion: ReduceMotion.System,
        }),
      );
      x.set(withTiming(next.x));
      y.set(withTiming(next.y));
    });
  const single = Gesture.Tap().onEnd((event, success) => {
    if (!success) return;
    if (detailMode) {
      const next = detailFocusTransform(event, size, rect, 3);
      scale.set(
        withTiming(next.scale, {
          duration: motion.sheet,
          reduceMotion: ReduceMotion.System,
        }),
      );
      x.set(withTiming(next.x));
      y.set(withTiming(next.y));
      return;
    }
    if (scale.get() <= 1.05 && event.x < size.width * 0.22)
      runOnJS(onSwipe)(-1);
    else if (scale.get() <= 1.05 && event.x > size.width * 0.78)
      runOnJS(onSwipe)(1);
    else runOnJS(onTap)();
  });
  return (
    <View
      style={styles.root}
      accessible
      accessibilityRole="button"
      accessibilityLabel="Reading page"
      accessibilityHint="Activate to show or hide reader controls."
      onAccessibilityTap={onTap}
      accessibilityActions={[
        { name: 'activate', label: 'Toggle reader controls' },
      ]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'activate') onTap();
      }}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
    >
      <GestureDetector
        gesture={Gesture.Simultaneous(
          pinch,
          pan,
          Gesture.Exclusive(double, single),
        )}
      >
        <Animated.View style={[styles.page, animated]}>
          <Image
            source={{ uri }}
            contentFit="contain"
            style={styles.page}
            onLoad={(event) => setImageSize(event.source)}
            accessibilityLabel="Current reading page"
          />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  page: { width: '100%', height: '100%' },
});
