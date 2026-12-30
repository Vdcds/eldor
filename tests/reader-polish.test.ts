import test from 'node:test';
import assert from 'node:assert/strict';
import { detailFocusTransform } from '../src/reader/engine/detailFocus';
import {
  bookParagraphs,
  bookStyles,
  lineHeightScale,
  marginMetrics,
  pdfBookDocument,
  bookScript,
  webFontStack,
} from '../src/features/reader/utils/bookDocument';
import {
  clampScrollRatio,
  initialState,
  mergeRestoredState,
  normalizeState,
  readableTitle,
  resolveDirection,
} from '../src/services/libraryLogic';
import {
  formatAudioTime,
  formatRemainingTime,
  formatSleepCountdown,
  nextAudioSpeed,
} from '../src/features/audio/utils/audioFormatting';
import { readerSurfaceTheme } from '../src/theme/darkReaderTheme';
import {
  compareVersions,
  extractReleaseSummary,
  isUpdateNewer,
} from '../src/services/updateVersion';
import { demoItems } from '../src/fixtures/demoLibrary';

test('focus places an interior detail at viewport center and clamps page edges', () => {
  const viewport = { width: 400, height: 800 };
  const page = { width: 400, height: 600 };
  const point = { x: 150, y: 350 };
  const focus = detailFocusTransform(point, viewport, page);
  assert.equal(200 + (point.x - 200) * focus.scale + focus.x, 200);
  assert.equal(400 + (point.y - 400) * focus.scale + focus.y, 400);
  assert.deepEqual(detailFocusTransform({ x: 0, y: 0 }, viewport, page), {
    scale: 3,
    x: 400,
    y: 500,
  });
});
test('PDF reflow restores wrapped words and keeps paragraph breaks', () => {
  assert.deepEqual(
    bookParagraphs('A won-\nderful story\ncontinues.\n\nAnother paragraph.'),
    ['A wonderful story continues.', 'Another paragraph.'],
  );
});
test('PDF text and titles stay escaped inside word markup', () => {
  const document = pdfBookDocument(
    '<script>alert("x")</script> & Alice’s',
    '<img src=x>',
    0,
    3,
  );
  assert.ok(!document.includes('<script>'));
  assert.ok(!document.includes('<img src=x>'));
  assert.ok(document.includes('&lt;img src=x&gt;'));
  assert.ok(document.includes('data-word="Alice’s"'));
  assert.ok(document.includes('&amp;'));
  assert.ok(document.includes('Page 1 of 3'));
  assert.doesNotThrow(
    () => new Function(bookScript('body{color:inherit}', true)),
  );
});
test('filename domain suffixes are removed while metadata titles remain intact', () => {
  const title = 'Spider-Man — The Other (2005) (TPB) GetComics.INFO';
  const item = { ...demoItems[0]!, title, filename: `${title}.cbz` };
  assert.equal(readableTitle(item), 'Spider-Man — The Other (2005) (TPB)');
  assert.equal(
    readableTitle({ ...item, title: 'A real title.info' }),
    'A real title.info',
  );
});
test('scroll ratios clamp cleanly and bookScript compiles with initialScroll', () => {
  assert.equal(clampScrollRatio(undefined), 0);
  assert.equal(clampScrollRatio(Number.NaN), 0);
  assert.equal(clampScrollRatio(-0.5), 0);
  assert.equal(clampScrollRatio(1.8), 1);
  assert.equal(clampScrollRatio(0.45678), 0.457);
  assert.doesNotThrow(
    () => new Function(bookScript('body{color:inherit}', true, 0.42)),
  );
});
test('manga defaults to RTL while per-book direction overrides always win', () => {
  const comic = { ...demoItems[0]!, id: 'c1', readingKind: 'comic' as const };
  const manga = { ...demoItems[0]!, id: 'm1', readingKind: 'manga' as const };
  assert.equal(resolveDirection(comic, initialState), 'ltr');
  assert.equal(resolveDirection(manga, initialState), 'rtl');
  const verticalGlobal = {
    ...initialState,
    preferences: { ...initialState.preferences, direction: 'vertical' as const },
  };
  assert.equal(resolveDirection(manga, verticalGlobal), 'vertical');
  const overridden = {
    ...initialState,
    bookPrefs: { m1: { direction: 'ltr' as const } },
  };
  assert.equal(resolveDirection(manga, overridden), 'ltr');
});
test('restoring Eldor Library backup merges newest progress, notes, favorites and prefs', () => {
  const current = {
    ...initialState,
    libraryFolderUri: 'content://eldor/library',
    favorites: ['a'],
    progress: {
      a: { index: 5, updatedAt: 200, scrollRatio: 0.4 },
      b: { index: 1, updatedAt: 50 },
    },
    bookPrefs: { a: { fitWidth: true } },
    notes: [
      {
        id: 'n1',
        itemId: 'a',
        index: 2,
        text: 'Local note',
        type: 'note' as const,
        createdAt: 100,
      },
    ],
  };
  const backup = {
    version: 1 as const,
    onboarded: true,
    favorites: ['b'],
    progress: {
      a: { index: 3, updatedAt: 100, scrollRatio: 0.2 },
      b: { index: 9, updatedAt: 300, scrollRatio: 0.75 },
    },
    audioPositions: { audio1: 420 },
    bookPrefs: { a: { pageStyle: 'clarity' as const }, b: { originalPdf: true } },
    notes: [
      {
        id: 'n1',
        itemId: 'a',
        index: 2,
        text: 'Older copy',
        type: 'note' as const,
        createdAt: 100,
      },
      {
        id: 'n2',
        itemId: 'b',
        index: 4,
        text: '',
        type: 'bookmark' as const,
        createdAt: 150,
      },
    ],
  };
  const merged = mergeRestoredState(current, backup);
  assert.equal(merged.onboarded, true);
  assert.equal(merged.libraryFolderUri, 'content://eldor/library');
  assert.equal(merged.progress.a?.index, 5);
  assert.equal(merged.progress.b?.index, 9);
  assert.equal(merged.progress.b?.scrollRatio, 0.75);
  assert.equal(merged.audioPositions?.audio1, 420);
  assert.deepEqual(merged.favorites.sort(), ['a', 'b']);
  assert.equal(merged.notes.length, 2);
  assert.equal(merged.bookPrefs?.a?.fitWidth, true);
  assert.equal(merged.bookPrefs?.a?.pageStyle, 'clarity');
  assert.equal(merged.bookPrefs?.b?.originalPdf, true);
});
test('reader themes, typography presets, and bookStyles generate valid CSS', () => {
  const oled = readerSurfaceTheme('oled');
  const sepia = readerSurfaceTheme('sepia');
  assert.equal(oled.background, '#000000');
  assert.equal(oled.isLight, false);
  assert.equal(sepia.isLight, true);
  assert.equal(lineHeightScale('compact'), 1.45);
  assert.equal(lineHeightScale('relaxed'), 1.95);
  assert.equal(marginMetrics('wide').horizontal, 36);
  assert.ok(webFontStack('mono').includes('monospace'));
  const css = bookStyles({
    size: 20,
    theme: 'oled',
    top: 80,
    bottom: 100,
    lineHeight: 'relaxed',
    margins: 'wide',
    proseFont: 'sans',
  });
  assert.ok(css.includes('#000000'));
  assert.ok(css.includes('1.95'));
  assert.ok(css.includes('36px'));
  assert.ok(css.includes('sans-serif'));
  const hydrated = normalizeState({
    preferences: { direction: 'rtl', fontSize: 22, theme: 'sepia', haptics: false },
  });
  assert.equal(hydrated.preferences.theme, 'sepia');
  assert.equal(hydrated.preferences.pageAnimation, 'slide');
  assert.equal(hydrated.preferences.showReadingFooter, true);
  assert.equal(hydrated.preferences.proseFont, 'serif');
});
test('audiobook time formatting, speed cycling, and sleep countdowns handle edge cases', () => {
  assert.equal(formatAudioTime(-5), '0:00');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
  assert.equal(formatAudioTime(65), '1:05');
  assert.equal(formatAudioTime(3600), '1:00:00');
  assert.equal(formatAudioTime(7504), '2:05:04');
  assert.equal(formatRemainingTime(120, 3720), '-1:00:00');
  assert.equal(formatRemainingTime(500, 0), '0:00');
  assert.equal(nextAudioSpeed(1), 1.1);
  assert.equal(nextAudioSpeed(1.5), 1.75);
  assert.equal(nextAudioSpeed(2.5), 0.8);
  assert.equal(formatSleepCountdown('off', 0), 'Off');
  assert.equal(formatSleepCountdown('end', 0), 'End of track');
  assert.equal(formatSleepCountdown('minutes', 892), '14:52');
});
test('app update semver comparison and release summary extraction work cleanly', () => {
  assert.equal(compareVersions('v0.7.0', '0.6.0'), 1);
  assert.equal(compareVersions('0.10.0', '0.9.9'), 1);
  assert.equal(compareVersions('v0.7.0', '0.7.0'), 0);
  assert.equal(compareVersions('0.6.9', '0.7.0'), -1);
  assert.equal(isUpdateNewer('v0.8.0', '0.7.0'), true);
  assert.equal(isUpdateNewer('v0.7.0', '0.7.0'), false);
  assert.equal(isUpdateNewer('', '0.7.0'), false);
  const summary = extractReleaseSummary(
    '# Release\n\n### What is new\n- **Update alerts:** Automatic notifications for new `APK` releases.\n- **File:** `eldor.apk`',
  );
  assert.equal(
    summary,
    'Update alerts: Automatic notifications for new APK releases.',
  );
});
