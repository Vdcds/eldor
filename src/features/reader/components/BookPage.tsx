import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/primitives';
import { useLibrary } from '@/services/localLibrary';
import type { PageTurnAnimation, ReaderSection } from '@/types/library';
import { font, motion, readerSurfaceTheme, space } from '@/theme';
import {
  bookParagraphs,
  bookStyles,
  lineHeightScale,
  marginMetrics,
  nativeProseFont,
  pdfBookDocument,
} from '../utils/bookDocument';
import { BookWebView } from './BookWebView';

type Props = {
  section: ReaderSection;
  index: number;
  count: number;
  title: string;
  initialScrollRatio?: number;
  onScrollRatio?: (ratio: number) => void;
  onChromeToggle: () => void;
  searchablePdf: boolean;
  onWordLookup: (word: string) => void;
  turnDirection?: -1 | 0 | 1;
  animation?: PageTurnAnimation;
};
export function BookPage({
  section,
  index,
  count,
  title,
  initialScrollRatio = 0,
  onScrollRatio,
  onChromeToggle,
  searchablePdf,
  onWordLookup,
  turnDirection = 0,
  animation = 'slide',
}: Props) {
  const { state } = useLibrary();
  const insets = useSafeAreaInsets();
  const prefs = state.preferences;
  const theme = prefs.theme;
  const surface = readerSurfaceTheme(theme);
  const size = prefs.fontSize;
  const leading = lineHeightScale(prefs.lineHeight);
  const metrics = marginMetrics(prefs.margins);
  const proseFontFamily = nativeProseFont(prefs.proseFont);
  const top = insets.top + space[16] + space[6],
    bottom = insets.bottom + space[16] + space[16] + space[6];
  const touch = useRef({ x: 0, y: 0, at: 0 });
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const restored = useRef(initialScrollRatio <= 0);
  const layoutHeight = useRef(0);
  const contentHeight = useRef(0);
  const shouldAnimate = turnDirection !== 0 && animation !== 'none';
  const enterX = useSharedValue(shouldAnimate ? turnDirection * 28 : 0);
  const enterScale = useSharedValue(
    shouldAnimate && animation === 'curl' ? 0.975 : 1,
  );
  const enterOpacity = useSharedValue(shouldAnimate ? 0.72 : 1);

  useEffect(() => {
    if (!shouldAnimate) return;
    const timing = {
      duration: animation === 'curl' ? motion.sheet : motion.fade,
      reduceMotion: ReduceMotion.System,
    };
    enterX.set(withTiming(0, timing));
    enterScale.set(withTiming(1, timing));
    enterOpacity.set(withTiming(1, timing));
  }, [animation, enterOpacity, enterScale, enterX, shouldAnimate]);

  const animatedContainer = useAnimatedStyle(() => ({
    opacity: enterOpacity.get(),
    transform: [{ translateX: enterX.get() }, { scale: enterScale.get() }],
  }));

  const maybeRestore = useCallback(() => {
    if (restored.current || initialScrollRatio <= 0) return;
    const max = contentHeight.current - layoutHeight.current;
    if (max <= 0) return;
    restored.current = true;
    scrollRef.current?.scrollTo({
      y: Math.round(max * initialScrollRatio),
      animated: false,
    });
  }, [initialScrollRatio]);
  const reportScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!restored.current || !onScrollRatio) return;
      const { contentOffset, contentSize, layoutMeasurement } =
        event.nativeEvent;
      const max = contentSize.height - layoutMeasurement.height;
      const ratio = max > 0 ? Math.max(0, Math.min(1, contentOffset.y / max)) : 0;
      onScrollRatio(ratio);
    },
    [onScrollRatio],
  );
  const source = useMemo(
    () =>
      searchablePdf
        ? { html: pdfBookDocument(section.text ?? '', title, index, count) }
        : { uri: section.uri },
    [searchablePdf, section.text, section.uri, title, index, count],
  );
  const css = bookStyles({
    size,
    theme,
    top,
    bottom,
    lineHeight: prefs.lineHeight,
    margins: prefs.margins,
    proseFont: prefs.proseFont,
  });
  const backgroundStyle = useMemo(
    () => ({ backgroundColor: surface.background }),
    [surface.background],
  );
  const inkStyle = useMemo(() => ({ color: surface.ink }), [surface.ink]);
  const mutedStyle = useMemo(() => ({ color: surface.muted }), [surface.muted]);
  const contentMetricsStyle = useMemo(
    () => ({
      paddingTop: top,
      paddingBottom: bottom,
      paddingHorizontal: metrics.horizontal,
      maxWidth: metrics.maxWidthPx,
    }),
    [bottom, metrics.horizontal, metrics.maxWidthPx, top],
  );
  const paragraphStyle = useMemo(
    () => ({
      color: surface.ink,
      fontFamily: proseFontFamily,
      fontSize: size,
      lineHeight: Math.round(size * leading),
    }),
    [leading, proseFontFamily, size, surface.ink],
  );

  if (searchablePdf || section.kind === 'html')
    return (
      <Animated.View style={[styles.root, backgroundStyle, animatedContainer]}>
        <BookWebView
          source={source}
          css={css}
          theme={theme}
          lookup={searchablePdf}
          initialScrollRatio={initialScrollRatio}
          onMessage={(message) => {
            if (message === 'toggle-chrome') {
              onChromeToggle();
              return;
            }
            try {
              const value = JSON.parse(message) as {
                type?: string;
                word?: string;
                ratio?: number;
              };
              if (value.type === 'lookup' && value.word)
                onWordLookup(value.word);
              else if (
                value.type === 'scroll' &&
                typeof value.ratio === 'number'
              ) {
                onScrollRatio?.(value.ratio);
              }
            } catch {
              /* Ignore document messages outside the reader bridge. */
            }
          }}
        />
      </Animated.View>
    );
  return (
    <Animated.View style={[styles.root, backgroundStyle, animatedContainer]}>
      <ScrollView
        ref={scrollRef}
        style={[styles.root, backgroundStyle]}
        contentContainerStyle={[styles.content, contentMetricsStyle]}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={250}
        onLayout={(event) => {
          layoutHeight.current = event.nativeEvent.layout.height;
          maybeRestore();
        }}
        onContentSizeChange={(_, height) => {
          contentHeight.current = height;
          maybeRestore();
        }}
        onScroll={reportScroll}
        onMomentumScrollEnd={reportScroll}
        onTouchStart={(event) => {
          touch.current = {
            x: event.nativeEvent.pageX,
            y: event.nativeEvent.pageY,
            at: Date.now(),
          };
        }}
        onTouchEnd={(event) => {
          if (
            Date.now() - touch.current.at < 300 &&
            Math.abs(event.nativeEvent.pageX - touch.current.x) +
              Math.abs(event.nativeEvent.pageY - touch.current.y) <
              10
          )
            onChromeToggle();
        }}
      >
        <View style={styles.heading}>
          <AppText variant="metadata" style={mutedStyle}>
            Chapter {index + 1} of {count}
          </AppText>
          <AppText variant="h2" style={[styles.title, inkStyle]}>
            {section.title || `Chapter ${index + 1}`}
          </AppText>
        </View>
        <View style={styles.prose}>
          {bookParagraphs(section.text).map((value, i) => (
            <AppText key={i} selectable style={paragraphStyle}>
              {value}
            </AppText>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    width: '100%',
    alignSelf: 'center',
  },
  heading: { alignItems: 'center', gap: space[3], marginBottom: space[8] },
  title: { textAlign: 'center', fontFamily: font.displaySemiBold },
  prose: { gap: space[4] },
});
