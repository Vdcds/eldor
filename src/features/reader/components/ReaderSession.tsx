import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AppButton, AppText, Chip, SegmentedControl } from '@/components/primitives';
import {
  addNote,
  getLibrary,
  recordProgress,
  removeNote,
  setBookPrefs,
  useLibrary,
} from '@/services/localLibrary';
import { selectionFeedback, successFeedback } from '@/services/feedback';
import {
  readableTitle,
  readingKindOf,
  resolveDirection,
  sectionLabel,
} from '@/services/libraryLogic';
import type { Direction, LibraryItem, ReaderTheme } from '@/types/library';
import { color, radii, readerSurfaceTheme, space } from '@/theme';
import type { PageStyle } from '@/reader/adapters/localDocument';
import { DetailControls } from './DetailControls';
import { useReader } from '../hooks/useReader';
import { useArtworkMode } from '../hooks/useArtworkMode';
import { useReaderHardware } from '../hooks/useReaderHardware';
import { ArtworkControls } from './ArtworkControls';
import { ComicPagePicker } from './ComicPagePicker';
import { ZoomPage } from './ZoomPage';
import { BookPage } from './BookPage';
import { ReaderAction, ReaderControls } from './ReaderControls';
import { ReaderSheet } from './ReaderSheet';
import { ReaderOptions } from './ReaderOptions';
import { ContinuousPages } from './ContinuousPages';
import { ReadingFooter } from './ReadingFooter';

export function ReaderSession({
  item,
  start,
}: {
  item: LibraryItem;
  start?: string;
}) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { state, error: saveError } = useLibrary();
  const savedBookPrefs = state.bookPrefs?.[item.id];
  const originalPdf = savedBookPrefs?.originalPdf ?? false;
  const pageStyle: PageStyle = savedBookPrefs?.pageStyle ?? 'original';
  const fitWidth = savedBookPrefs?.fitWidth ?? false;
  const direction = resolveDirection(item, state);
  const rtl = direction === 'rtl';
  const pageAnimation = state.preferences.pageAnimation ?? 'slide';
  const [detailMode, setDetailMode] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [turnDirection, setTurnDirection] = useState<-1 | 0 | 1>(0);
  const [scrubbing, setScrubbing] = useState(false);
  const reader = useReader(item, start, {
    originalPdf,
    pageStyle: item.format === 'pdf' && !originalPdf ? 'original' : pageStyle,
  });
  const [chrome, setChrome] = useState(true),
    [sheet, setSheet] = useState<'settings' | 'note' | 'pages' | null>(null),
    [note, setNote] = useState('');
  const artwork = useArtworkMode();
  const [artworkFitWidth, setArtworkFitWidth] = useState(true);
  const [verticalStart, setVerticalStart] = useState(reader.index);
  const book =
    ['pdf', 'epub', 'text'].includes(item.format) ||
    readingKindOf(item) === 'book';
  const isImagePage = reader.section?.kind === 'image';
  const activeTheme: ReaderTheme = isImagePage
    ? state.preferences.theme === 'oled'
      ? 'oled'
      : 'night'
    : book
      ? state.preferences.theme
      : state.preferences.theme === 'oled'
        ? 'oled'
        : 'night';
  const surface = readerSurfaceTheme(activeTheme);
  const rootBgStyle = useMemo(
    () => ({ backgroundColor: surface.background }),
    [surface.background],
  );
  const statusTextStyle = useMemo(() => ({ color: surface.ink }), [surface.ink]);
  const currentBookmark = state.notes.find(
    (value) =>
      value.itemId === item.id &&
      value.index === reader.index &&
      value.type === 'bookmark',
  );
  const vertical =
    direction === 'vertical' &&
    ['cbz', 'cbr', 'cb7', 'pdf', 'images'].includes(item.format) &&
    !book &&
    !artwork.active &&
    !detailMode;
  const canSwipeLeft = rtl
    ? reader.index > 0
    : reader.index < item.pageCount - 1;
  const canSwipeRight = rtl
    ? reader.index < item.pageCount - 1
    : reader.index > 0;
  useReaderHardware({
    keepAwake: state.preferences.keepAwake !== false,
    volumePaging:
      state.preferences.volumePaging !== false &&
      sheet === null &&
      !vertical,
    onVolumeTurn: (delta) => go(reader.index + delta),
  });
  useEffect(() => {
    if (!chrome || sheet || scrubbing) return;
    const timer = setTimeout(() => setChrome(false), 6500);
    return () => clearTimeout(timer);
  }, [chrome, sheet, scrubbing, reader.index]);
  useEffect(() => {
    if (!detailMode) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      setDetailMode(false);
      setChrome(true);
      return true;
    });
    return () => listener.remove();
  }, [detailMode]);
  function openFocus() {
    setSheet(null);
    setDetailMode(true);
    setChrome(false);
  }
  function closeFocus() {
    setDetailMode(false);
    setResetToken((value) => value + 1);
    setChrome(true);
  }
  function go(index: number, visualDelta?: -1 | 0 | 1) {
    const clamped = Math.max(0, Math.min(Math.max(0, item.pageCount - 1), index));
    if (clamped === reader.index) return;
    const delta =
      visualDelta ??
      (clamped > reader.index
        ? direction === 'rtl'
          ? -1
          : 1
        : direction === 'rtl'
          ? 1
          : -1);
    setTurnDirection(delta);
    reader.setIndex(clamped);
    setVerticalStart(clamped);
    setChrome(!artwork.active);
    selectionFeedback();
  }
  function openArtwork() {
    setSheet(null);
    setDetailMode(false);
    setArtworkFitWidth(true);
    setChrome(false);
    artwork.enter();
    selectionFeedback();
  }
  function closeArtwork() {
    artwork.exit();
    setChrome(true);
  }
  async function bookmark() {
    if (currentBookmark) await removeNote(currentBookmark.id);
    else
      await addNote({
        itemId: item.id,
        index: reader.index,
        text: '',
        type: 'bookmark',
      });
    successFeedback();
  }
  const back = () =>
    router.canGoBack() ? router.back() : router.replace('/library');
  const lookUpWord = (word: string) => {
    const value = word.trim();
    if (!/^[\p{L}\p{N}'’-]{1,80}$/u.test(value)) return;
    void WebBrowser.openBrowserAsync(
      `https://www.google.com/search?q=${encodeURIComponent(`${value} meaning`)}`,
    );
  };
  const showFooter =
    state.preferences.showReadingFooter !== false &&
    !chrome &&
    !artwork.active &&
    !detailMode &&
    sheet === null;
  return (
    <View
      onAccessibilityEscape={() =>
        detailMode ? closeFocus() : artwork.active ? closeArtwork() : back()
      }
      style={[styles.root, rootBgStyle]}
    >
      <StatusBar
        style={surface.isLight ? 'dark' : 'light'}
        hidden={artwork.active || detailMode || !chrome}
      />
      {vertical ? (
        <ContinuousPages
          key={verticalStart}
          onTap={() => setChrome((value) => !value)}
          count={item.pageCount}
          start={verticalStart}
          adapter={reader.adapter}
          onPage={(index) => {
            reader.setIndex(index);
            void recordProgress(item, index);
          }}
        />
      ) : reader.error ? (
        <View style={styles.center}>
          <AppText style={statusTextStyle}>{reader.error}</AppText>
          <AppButton label="Retry page" onPress={reader.retry} />
          <AppButton label="Back to library" onPress={back} />
        </View>
      ) : !reader.section ? (
        <View style={styles.center}>
          <ActivityIndicator color={surface.accent} />
          <AppText style={statusTextStyle}>
            Opening {sectionLabel(item, false).toLowerCase()} {reader.index + 1}
            …
          </AppText>
        </View>
      ) : reader.section.kind === 'image' ? (
        <ZoomPage
          key={reader.section.uri}
          fitWidth={
            detailMode ? false : artwork.active ? artworkFitWidth : fitWidth
          }
          detailMode={detailMode}
          resetToken={resetToken}
          turnDirection={turnDirection}
          animation={pageAnimation}
          canSwipeLeft={canSwipeLeft}
          canSwipeRight={canSwipeRight}
          uri={reader.section.uri}
          onTap={() => setChrome(!chrome)}
          onSwipe={(delta) =>
            go(
              reader.index + (rtl ? -delta : delta),
              delta > 0 ? 1 : -1,
            )
          }
        />
      ) : (
        <BookPage
          key={`${reader.section.uri}:${reader.index}`}
          title={readableTitle(item)}
          section={reader.section}
          index={reader.index}
          count={item.pageCount}
          initialScrollRatio={reader.initialScrollRatio}
          onScrollRatio={reader.saveScrollRatio}
          onChromeToggle={() => setChrome((value) => !value)}
          searchablePdf={item.format === 'pdf'}
          onWordLookup={lookUpWord}
          turnDirection={turnDirection}
          animation={pageAnimation}
        />
      )}
      <ReadingFooter
        visible={showFooter}
        index={reader.index}
        count={item.pageCount}
        sectionLabel={sectionLabel(item, false)}
        rtl={rtl}
        theme={activeTheme}
      />
      {detailMode && (
        <DetailControls
          exit={closeFocus}
          reset={() => setResetToken((value) => value + 1)}
        />
      )}
      <ReaderControls
        visible={chrome && !artwork.active && !detailMode}
        title={readableTitle(item)}
        index={reader.index}
        count={item.pageCount}
        back={back}
        go={go}
        chapters={() =>
          !book || item.format === 'pdf'
            ? setSheet('pages')
            : router.push({
                pathname: '/series/[seriesId]/chapters',
                params: { seriesId: item.id },
              })
        }
        settings={() => setSheet('settings')}
        note={() => setSheet('note')}
        bookmark={() => void bookmark()}
        bookmarked={Boolean(currentBookmark)}
        onArtwork={openArtwork}
        onFocus={openFocus}
        sectionLabel={sectionLabel(item, false)}
        supportsArtwork={reader.section?.kind === 'image'}
        rtl={rtl}
        theme={activeTheme}
        onScrubChange={setScrubbing}
      />
      {artwork.active && (
        <ArtworkControls
          visible={chrome}
          index={reader.index}
          count={item.pageCount}
          go={go}
          exit={closeArtwork}
          fitWidth={artworkFitWidth}
          toggleFit={() => setArtworkFitWidth((value) => !value)}
          rtl={rtl}
        />
      )}
      {(saveError || artwork.error) && (
        <View style={[styles.hint, { top: insets.top + 76 }]}>
          <AppText variant="bodySmall" tone="reader" style={styles.hintCopy}>
            {saveError || artwork.error}
          </AppText>
          <ReaderAction
            icon={X}
            label="Dismiss"
            onPress={() => {
              artwork.dismissError();
            }}
          />
        </View>
      )}
      <ReaderSheet
        title={
          sheet === 'pages'
            ? 'Find your page'
            : sheet === 'note'
              ? 'Leave a note'
              : 'Reading preferences'
        }
        open={sheet !== null}
        onClose={() => setSheet(null)}
      >
        {sheet === 'pages' ? (
          <ComicPagePicker
            index={reader.index}
            count={item.pageCount}
            adapter={reader.adapter}
            go={(index) => {
              go(index);
              setSheet(null);
            }}
          />
        ) : sheet === 'note' ? (
          <>
            <AppText tone="secondary">
              {readableTitle(item)} · {sectionLabel(item, false).toLowerCase()}{' '}
              {reader.index + 1}
            </AppText>
            <TextInput
              accessibilityLabel="Your note"
              multiline
              value={note}
              onChangeText={setNote}
              placeholder="What stays with you?"
              placeholderTextColor={color.text.secondary}
              style={styles.input}
            />
            <AppButton
              label="Save note"
              disabled={!note.trim()}
              onPress={() => {
                void addNote({
                  itemId: item.id,
                  index: reader.index,
                  text: note.trim(),
                  type: 'note',
                }).then(() => {
                  if (!getLibrary().error) {
                    setNote('');
                    setSheet(null);
                    successFeedback();
                  }
                });
              }}
            />
          </>
        ) : (
          <>
            {item.format === 'pdf' && (
              <>
                <AppText variant="label">PDF view</AppText>
                <View style={styles.fitOptions}>
                  <Chip
                    label="Readable text"
                    selected={!originalPdf}
                    onPress={() => {
                      void setBookPrefs(item.id, { originalPdf: false });
                      setDetailMode(false);
                    }}
                  />
                  <Chip
                    label="Original pages"
                    selected={originalPdf}
                    onPress={() =>
                      void setBookPrefs(item.id, { originalPdf: true })
                    }
                  />
                </View>
                <AppText variant="bodySmall" tone="secondary">
                  Readable text reflows pages that contain text. Original pages
                  preserve the layout, illustrations and speech bubbles. Scanned
                  PDFs always display as pages.
                </AppText>
              </>
            )}
            {(['cbz', 'cbr', 'cb7', 'images'].includes(item.format) ||
              (item.format === 'pdf' &&
                (originalPdf || reader.section?.kind === 'image'))) && (
              <>
                <AppText variant="label">Page appearance</AppText>
                <View style={styles.fitOptions}>
                  {(['original', 'clarity', 'ink'] as const).map((value) => (
                    <Chip
                      key={value}
                      label={
                        value === 'original'
                          ? 'Original'
                          : value === 'clarity'
                            ? 'Clarity'
                            : 'Ink'
                      }
                      selected={pageStyle === value}
                      onPress={() =>
                        void setBookPrefs(item.id, {
                          ...(item.format === 'pdf'
                            ? { originalPdf: true }
                            : {}),
                          pageStyle: value,
                        })
                      }
                    />
                  ))}
                </View>
                <AppText variant="bodySmall" tone="secondary">
                  Clarity sharpens edges; Ink boosts contrast in black and
                  white. Applied locally to a preview. The original stays
                  intact.
                </AppText>
              </>
            )}
            {(reader.section?.kind === 'image' || !book) && (
              <View style={styles.fitOptions}>
                <AppText variant="label" style={styles.fullWidth}>
                  Page flow for this title
                </AppText>
                <View style={styles.fullWidth}>
                  <SegmentedControl
                    options={
                      [
                        { value: 'ltr', label: 'Left to right' },
                        { value: 'rtl', label: 'Right to left' },
                        { value: 'vertical', label: 'Vertical' },
                      ] satisfies { value: Direction; label: string }[]
                    }
                    value={direction}
                    onChange={(next) =>
                      void setBookPrefs(item.id, { direction: next })
                    }
                  />
                </View>
                <Chip
                  label="Fit page"
                  selected={!fitWidth}
                  onPress={() => void setBookPrefs(item.id, { fitWidth: false })}
                />
                <Chip
                  label="Fit width"
                  selected={fitWidth}
                  onPress={() => void setBookPrefs(item.id, { fitWidth: true })}
                />
                <AppText variant="bodySmall" tone="secondary">
                  Tap the edges to turn pages. Tap the center to hide controls.
                  Double-tap a detail to zoom. Artwork opens landscape with
                  controls hidden. Focus lets you tap a speech bubble and read
                  it up close.
                </AppText>
              </View>
            )}
            <ReaderOptions />
          </>
        )}
      </ReaderSheet>
    </View>
  );
}
const styles = StyleSheet.create({
  fitOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  fullWidth: { width: '100%' },
  root: { flex: 1, backgroundColor: color.background.reader },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    padding: space[6],
  },
  hint: {
    position: 'absolute',
    left: space[4],
    right: space[4],
    padding: space[3],
    backgroundColor: color.reader.surface,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  hintCopy: { flex: 1 },
  input: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: color.border.subtle,
    borderRadius: radii.md,
    padding: space[4],
    textAlignVertical: 'top',
    fontSize: 16,
    color: color.text.primary,
    backgroundColor: color.background.surface,
  },
});
