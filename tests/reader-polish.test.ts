import test from 'node:test';
import assert from 'node:assert/strict';
import { detailFocusTransform } from '../src/reader/engine/detailFocus';
import {
  bookParagraphs,
  pdfBookDocument,
  bookScript,
} from '../src/features/reader/utils/bookDocument';
import { readableTitle } from '../src/services/libraryLogic';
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
