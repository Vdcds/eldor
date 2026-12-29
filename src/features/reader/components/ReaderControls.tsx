import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RectangleHorizontal,
  ScanSearch,
  List,
  Settings2,
  StickyNote,
} from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { AppText } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import type { LucideIcon } from 'lucide-react-native';
import type { ReaderTheme } from '@/types/library';
import { motion, radii, readerSurfaceTheme, space } from '@/theme';

export function ReaderAction({
  icon: Icon,
  label,
  onPress,
  selected = false,
  disabled = false,
  theme = 'night',
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  theme?: ReaderTheme;
}) {
  const surface = readerSurfaceTheme(theme);
  const iconColor = selected ? surface.accent : surface.ink;
  const labelStyle = useMemo(() => ({ color: surface.ink }), [surface.ink]);
  const selectedBg = useMemo(
    () => ({
      backgroundColor: surface.isLight ? surface.selection : surface.background,
    }),
    [surface.background, surface.isLight, surface.selection],
  );
  return (
    <Tactile
      accessibilityLabel={label}
      accessibilityHint={
        label === 'Artwork'
          ? 'Open landscape view. Tap the page to show controls.'
          : undefined
      }
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, selected && selectedBg, disabled && styles.disabled]}
    >
      <Icon size={21} color={iconColor} strokeWidth={selected ? 2.2 : 1.8} />
      <AppText variant="metadata" style={[styles.actionLabel, labelStyle]}>
        {label}
      </AppText>
    </Tactile>
  );
}

export function ReaderControls({
  visible = true,
  title,
  index,
  count,
  back,
  go,
  chapters,
  settings,
  note,
  bookmark,
  bookmarked,
  onArtwork,
  onFocus,
  sectionLabel,
  supportsArtwork,
  rtl = false,
  theme = 'night',
  onScrubChange,
}: {
  visible?: boolean;
  title: string;
  index: number;
  count: number;
  back: () => void;
  go: (index: number) => void;
  chapters: () => void;
  settings: () => void;
  note: () => void;
  bookmark: () => void;
  bookmarked: boolean;
  onArtwork: () => void;
  onFocus: () => void;
  sectionLabel: string;
  supportsArtwork: boolean;
  rtl?: boolean;
  theme?: ReaderTheme;
  onScrubChange?: (scrubbing: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const surface = readerSurfaceTheme(theme);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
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

  const topAnimated = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * -18 }],
  }));

  const bottomAnimated = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 18 }],
  }));

  const maxIndex = Math.max(0, count - 1);
  const displayIndex = scrubIndex ?? index;
  const sliderValue = rtl ? maxIndex - displayIndex : displayIndex;
  const toPageIndex = (raw: number) => {
    const rounded = Math.max(0, Math.min(maxIndex, Math.round(raw)));
    return rtl ? maxIndex - rounded : rounded;
  };
  const percent =
    count > 0 ? Math.round(((displayIndex + 1) / Math.max(1, count)) * 100) : 0;

  const leftDisabled = rtl ? index >= maxIndex : index === 0;
  const rightDisabled = rtl ? index === 0 : index >= maxIndex;
  const onLeftPress = () => go(rtl ? index + 1 : index - 1);
  const onRightPress = () => go(rtl ? index - 1 : index + 1);

  const surfaceChromeStyle = useMemo(
    () => ({
      backgroundColor: surface.surface,
      borderColor: surface.border,
    }),
    [surface.border, surface.surface],
  );
  const titleStyle = useMemo(() => ({ color: surface.ink }), [surface.ink]);
  const subtitleStyle = useMemo(
    () => ({ color: surface.muted }),
    [surface.muted],
  );
  const dividerStyle = useMemo(
    () => ({
      backgroundColor: surface.border,
      opacity: surface.isLight ? 0.9 : 0.65,
    }),
    [surface.border, surface.isLight],
  );

  return (
    <>
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[
          styles.top,
          surfaceChromeStyle,
          { paddingTop: Math.max(insets.top, space[3]) },
          topAnimated,
        ]}
      >
        <ReaderAction
          icon={ArrowLeft}
          label="Back"
          onPress={back}
          theme={theme}
        />
        <View style={styles.title}>
          <AppText variant="label" style={titleStyle} numberOfLines={1}>
            {title}
          </AppText>
          <AppText variant="metadata" style={subtitleStyle}>
            {sectionLabel} {displayIndex + 1} of {count}
            {rtl ? ' · RTL' : ''}
          </AppText>
        </View>
        <ReaderAction
          icon={Bookmark}
          label="Bookmark"
          selected={bookmarked}
          onPress={bookmark}
          theme={theme}
        />
      </Animated.View>
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[
          styles.bottomWrap,
          { bottom: Math.max(insets.bottom, space[3]) },
          bottomAnimated,
        ]}
      >
        {scrubIndex !== null && (
          <View style={[styles.scrubPill, surfaceChromeStyle]}>
            <AppText variant="label" style={titleStyle}>
              {sectionLabel} {scrubIndex + 1} of {count}
            </AppText>
            <AppText variant="metadata" style={subtitleStyle}>
              {percent}%{rtl ? ' · Right to left' : ''}
            </AppText>
          </View>
        )}
        <View style={[styles.bottom, surfaceChromeStyle]}>
          <View style={styles.paging}>
            <ReaderAction
              icon={ChevronLeft}
              label={rtl ? 'Next' : 'Previous'}
              disabled={leftDisabled}
              onPress={onLeftPress}
              theme={theme}
            />
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={Math.max(1, maxIndex)}
              step={1}
              value={sliderValue}
              onSlidingStart={() => {
                setScrubIndex(index);
                onScrubChange?.(true);
              }}
              onValueChange={(raw) => setScrubIndex(toPageIndex(raw))}
              onSlidingComplete={(raw) => {
                const target = toPageIndex(raw);
                setScrubIndex(null);
                onScrubChange?.(false);
                go(target);
              }}
              disabled={count <= 1}
              minimumTrackTintColor={rtl ? surface.border : surface.accent}
              maximumTrackTintColor={rtl ? surface.accent : surface.border}
              thumbTintColor={surface.accent}
              accessibilityLabel="Reading position"
            />
            <ReaderAction
              icon={ChevronRight}
              label={rtl ? 'Previous' : 'Next'}
              disabled={rightDisabled}
              onPress={onRightPress}
              theme={theme}
            />
          </View>
          <View style={[styles.divider, dividerStyle]} />
          <View style={styles.tools}>
            <ReaderAction
              icon={List}
              label={`${sectionLabel}s`}
              onPress={chapters}
              theme={theme}
            />
            {supportsArtwork && (
              <ReaderAction
                icon={RectangleHorizontal}
                label="Artwork"
                onPress={onArtwork}
                theme={theme}
              />
            )}
            {supportsArtwork && (
              <ReaderAction
                icon={ScanSearch}
                label="Focus"
                onPress={onFocus}
                theme={theme}
              />
            )}
            <ReaderAction
              icon={StickyNote}
              label="Note"
              onPress={note}
              theme={theme}
            />
            <ReaderAction
              icon={Settings2}
              label="Options"
              onPress={settings}
              theme={theme}
            />
          </View>
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space[3],
    paddingBottom: space[3],
    borderBottomWidth: 1,
  },
  title: {
    flex: 1,
    alignItems: 'flex-start',
    paddingHorizontal: space[3],
    gap: space[1],
  },
  bottomWrap: {
    position: 'absolute',
    left: space[4],
    right: space[4],
    gap: space[2],
  },
  scrubPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  bottom: {
    paddingHorizontal: space[2],
    paddingVertical: space[1],
    borderRadius: radii.lg,
    borderWidth: 1,
  },
  paging: { flexDirection: 'row', alignItems: 'center' },
  tools: { flexDirection: 'row', justifyContent: 'space-around' },
  divider: {
    height: 1,
    marginHorizontal: space[3],
  },
  slider: { flex: 1 },
  action: {
    minWidth: 52,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    padding: space[1],
    borderRadius: radii.md,
  },
  actionLabel: { fontSize: 10 },
  disabled: { opacity: 0.35 },
});
