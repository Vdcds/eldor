import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { containedRect } from '@/reader/engine/geometry';
import { detailFocusTransform } from '@/reader/engine/detailFocus';
import { pageFitTransform } from '@/reader/engine/pageFit';
import type { PageTurnAnimation } from '@/types/library';
import { motion } from '@/theme';

type Props = {
  uri: string;
  onTap: () => void;
  onSwipe: (delta: number) => void;
  fitWidth?: boolean;
  detailMode?: boolean;
  resetToken?: number;
  turnDirection?: -1 | 0 | 1;
  animation?: PageTurnAnimation;
  canSwipeLeft?: boolean;
  canSwipeRight?: boolean;
};

export function ZoomPage({
  uri,
  onTap,
  onSwipe,
  fitWidth = false,
  detailMode = false,
  resetToken = 0,
  turnDirection = 0,
  animation = 'slide',
  canSwipeLeft = true,
  canSwipeRight = true,
}: Props) {
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [imageSize, setImageSize] = useState({ width: 1, height: 1 });
  const scale = useSharedValue(1),
    baseScale = useSharedValue(1),
    x = useSharedValue(0),
    y = useSharedValue(0),
    baseX = useSharedValue(0),
    baseY = useSharedValue(0),
    dragX = useSharedValue(0),
    turning = useSharedValue(false),
    enterProgress = useSharedValue(
      turnDirection === 0 || animation === 'none' ? 0 : 1,
    );
  const rect = useMemo(
    () =>
      containedRect(size.width, size.height, imageSize.width, imageSize.height),
    [size.width, size.height, imageSize.width, imageSize.height],
  );

  useEffect(() => {
    turning.set(false);
    dragX.set(0);
    if (turnDirection === 0 || animation === 'none') {
      enterProgress.set(0);
      return;
    }
    enterProgress.set(1);
    enterProgress.set(
      withTiming(0, {
        duration: animation === 'curl' ? motion.sheet : motion.fade + 40,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [animation, dragX, enterProgress, turnDirection, turning, uri]);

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

  const animated = useAnimatedStyle(() => {
    if (animation === 'none') {
      return {
        opacity: 1,
        transform: [
          { translateX: x.get() },
          { translateY: y.get() },
          { scale: scale.get() },
        ],
      };
    }
    const width = Math.max(240, size.width);
    const enterOffset =
      enterProgress.get() * turnDirection * Math.min(width * 0.28, 128);
    const totalX = dragX.get() + enterOffset;
    const progress = Math.min(1, Math.abs(totalX) / width);

    if (animation === 'curl') {
      const rotateDeg = -(totalX / width) * 18;
      const pageScale = 1 - progress * 0.06;
      return {
        opacity: 1 - progress * 0.26,
        transform: [
          { perspective: 1100 },
          { translateX: x.get() + totalX },
          { translateY: y.get() },
          { rotateY: `${rotateDeg}deg` },
          { scale: scale.get() * pageScale },
        ],
      };
    }

    const pageScale = 1 - progress * 0.035;
    return {
      opacity: 1 - progress * 0.18,
      transform: [
        { translateX: x.get() + totalX },
        { translateY: y.get() },
        { scale: scale.get() * pageScale },
      ],
    };
  });

  const commitTurn = (delta: 1 | -1) => {
    'worklet';
    const allowed = delta > 0 ? canSwipeLeft : canSwipeRight;
    if (!allowed) {
      dragX.set(withSpring(0, motion.spring));
      return;
    }
    if (turning.get()) return;
    turning.set(true);
    if (animation === 'none') {
      dragX.set(0);
      runOnJS(onSwipe)(delta);
      return;
    }
    const target = (delta > 0 ? -1 : 1) * Math.min(size.width * 0.36, 160);
    dragX.set(
      withTiming(
        target,
        {
          duration: 115,
          easing: Easing.in(Easing.quad),
          reduceMotion: ReduceMotion.System,
        },
        (finished) => {
          if (finished) runOnJS(onSwipe)(delta);
        },
      ),
    );
  };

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
    .minDistance(10)
    .onStart(() => {
      baseX.set(x.get());
      baseY.set(y.get());
    })
    .onUpdate((event) => {
      if (turning.get()) return;
      if (scale.get() > 1.05) {
        const maxX = Math.max(0, (rect.width * scale.get() - size.width) / 2),
          maxY = Math.max(0, (rect.height * scale.get() - size.height) / 2);
        x.set(
          Math.max(-maxX, Math.min(maxX, baseX.get() + event.translationX)),
        );
        y.set(
          Math.max(-maxY, Math.min(maxY, baseY.get() + event.translationY)),
        );
        return;
      }
      if (animation === 'none' || detailMode) return;
      if (Math.abs(event.translationX) < Math.abs(event.translationY) * 0.75) {
        return;
      }
      const wantsLeft = event.translationX < 0;
      const allowed = wantsLeft ? canSwipeLeft : canSwipeRight;
      dragX.set(allowed ? event.translationX : event.translationX * 0.22);
    })
    .onEnd((event) => {
      if (turning.get()) return;
      if (scale.get() > 1.05) return;
      if (detailMode) {
        dragX.set(withSpring(0, motion.spring));
        return;
      }
      const horizontal =
        Math.abs(event.translationX) > Math.abs(event.translationY) * 0.8;
      const distanceThreshold = Math.min(68, Math.max(42, size.width * 0.16));
      const committed =
        horizontal &&
        (Math.abs(event.translationX) > distanceThreshold ||
          Math.abs(event.velocityX) > 480);
      if (committed) {
        commitTurn(event.translationX < 0 ? 1 : -1);
      } else {
        dragX.set(withSpring(0, motion.spring));
      }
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
    if (scale.get() <= 1.05 && event.x < size.width * 0.22) commitTurn(-1);
    else if (scale.get() <= 1.05 && event.x > size.width * 0.78) commitTurn(1);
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
