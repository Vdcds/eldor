import test from 'node:test';
import assert from 'node:assert/strict';
import {
  audiobookItems,
  filterLibrary,
  initialState,
  normalizeState,
  pageIndex,
  progressOf,
  readableTitle,
  readingKindOf,
  readingItems,
  sectionLabel,
} from '../src/services/libraryLogic';
import {
  containedRect,
  focusTransform,
  regionAt,
} from '../src/reader/engine/geometry';
import type { LibraryItem } from '../src/types/library';
const item: LibraryItem = {
  id: 'a',
  title: 'Road',
  author: 'Mira',
  description: '',
  filename: 'road.cbz',
  format: 'cbz',
  bytes: 100,
  createdAt: 1,
  pageCount: 10,
  coverUri: '',
};
test('restored locators stay within a document, including invalid inputs', () => {
  assert.equal(pageIndex(-2, 10), 0);
  assert.equal(pageIndex(99, 10), 9);
  assert.equal(pageIndex(NaN, 10), 0);
  assert.equal(pageIndex(2.8, 10), 2);
  assert.equal(pageIndex(10, 0), 0);
});
test('unread books start at zero and the final page reaches completion', () => {
  assert.equal(progressOf(item, initialState), 0);
  assert.equal(
    progressOf(item, {
      ...initialState,
      progress: { a: { index: 9, updatedAt: 1 } },
    }),
    1,
  );
});
test('favorites cannot include other formats through a filter fallback', () => {
  const books = [
    item,
    { ...item, id: 'b', format: 'pdf' as const, title: 'Lake', createdAt: 2 },
  ];
  assert.deepEqual(
    filterLibrary(
      books,
      '',
      'Favorites',
      { ...initialState, favorites: ['b'] },
      'Recently Added',
    ).map((x) => x.id),
    ['b'],
  );
  assert.deepEqual(
    filterLibrary(books, 'MIRA', 'CBZ', initialState, 'Title').map((x) => x.id),
    ['a'],
  );
});
test('older empty preferences acquire defaults without replacing saved values', () => {
  assert.equal(normalizeState({}).preferences.direction, 'ltr');
  assert.equal(normalizeState({ onboarded: true }).onboarded, true);
});
test('focus coordinates account for letterboxing and reject outside taps', () => {
  const rect = containedRect(400, 800, 1000, 1000);
  assert.deepEqual(rect, { x: 0, y: 200, width: 400, height: 400 });
  assert.equal(regionAt(200, 100, rect), null);
  const region = regionAt(200, 400, rect)!;
  assert.ok(region.x >= 0 && region.x + region.width <= 1);
  const transform = focusTransform({ ...region, id: 'r' }, rect, 400, 800);
  assert.equal(transform.scale, 2);
  assert.ok(Math.abs(transform.x) < 1);
  assert.ok(Math.abs(transform.y) < 1);
});
test('download filenames are readable without changing real metadata titles', () => {
  const download = {
    ...item,
    title: 'OceanofPDF.com_The_Great_Indian_Brain_Rot',
    filename: 'OceanofPDF.com_The_Great_Indian_Brain_Rot.pdf',
  };
  assert.equal(readableTitle(download), 'The Great Indian Brain Rot');
  assert.equal(
    readableTitle({ ...download, title: 'A Publisher Title' }),
    'A Publisher Title',
  );
  assert.deepEqual(
    filterLibrary([download], 'Great Indian', 'All', initialState, 'Title').map(
      (value) => value.id,
    ),
    ['a'],
  );
});
test('reading labels preserve PDF and comics as pages, books or manga as chapters', () => {
  assert.equal(readingKindOf(item), 'comic');
  assert.equal(sectionLabel(item), 'Pages');
  assert.equal(sectionLabel({ ...item, format: 'pdf' }), 'Pages');
  assert.equal(
    sectionLabel({ ...item, format: 'cbr', readingKind: 'manga' }),
    'Chapters',
  );
});
test('audiobooks stay on the listening shelf while books and comics stay in Library', () => {
  const audio: LibraryItem = {
    ...item,
    id: 'audio',
    title: 'A spoken story',
    filename: 'story.m4b',
    format: 'audio',
  };
  const files = [item, audio, { ...item, id: 'book', format: 'epub' as const }];
  assert.deepEqual(
    readingItems(files).map((entry) => entry.id),
    ['a', 'book'],
  );
  assert.deepEqual(
    audiobookItems(files).map((entry) => entry.id),
    ['audio'],
  );
  assert.equal(sectionLabel(audio), 'Tracks');
});
