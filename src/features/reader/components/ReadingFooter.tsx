import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/primitives';
import type { ReaderTheme } from '@/types/library';
import { motion, readerSurfaceTheme, space } from '@/theme';

function formatClock(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function ReadingFooter({
  visible,
  index,
  count,
  sectionLabel,
  rtl = false,
  theme = 'night',
}: {
  visible: boolean;
  index: number;
  count: number;
  sectionLabel: string;
  rtl?: boolean;
  theme?: ReaderTheme;
}) {
  const insets = useSafeAreaInsets();
  const surface = readerSurfaceTheme(theme);
  const [clock, setClock] = useState(() => formatClock(new Date()));
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    opacity.set(
      withTiming(visible ? 1 : 0, {
        duration: motion.fade,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [opacity, visible]);

  useEffect(() => {
    const update = () => setClock(formatClock(new Date()));
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  const animated = useAnimatedStyle(() => ({
    opacity: opacity.get(),
  }));

  const ratio = count > 0 ? Math.min(1, Math.max(0, (index + 1) / count)) : 0;
  const percent = Math.round(ratio * 100);
  const mutedStyle = useMemo(() => ({ color: surface.muted }), [surface.muted]);
  const trackStyle = useMemo(
    () => ({ backgroundColor: surface.border }),
    [surface.border],
  );
  const fillStyle = useMemo(
    () => ({
      backgroundColor: surface.accent,
      width: `${percent}%` as const,
      alignSelf: (rtl ? 'flex-end' : 'flex-start') as 'flex-end' | 'flex-start',
    }),
    [percent, rtl, surface.accent],
  );

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.root,
        { paddingBottom: Math.max(insets.bottom, space[2]) },
        animated,
      ]}
    >
      <View style={styles.meta}>
        <AppText variant="metadata" style={[styles.caption, mutedStyle]}>
          {sectionLabel} {index + 1}/{Math.max(1, count)} · {percent}%
          {rtl ? ' · RTL' : ''}
        </AppText>
        <AppText variant="metadata" style={[styles.caption, mutedStyle]}>
          {clock}
        </AppText>
      </View>
      <View style={[styles.track, trackStyle]}>
        <View style={[styles.fill, fillStyle]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space[4],
    gap: space[1],
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  caption: { fontSize: 11, lineHeight: 14, opacity: 0.78 },
  track: {
    height: 2,
    width: '100%',
    opacity: 0.55,
    overflow: 'hidden',
  },
  fill: { height: 2 },
});
