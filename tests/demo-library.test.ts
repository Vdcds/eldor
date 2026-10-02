import test from 'node:test';
import assert from 'node:assert/strict';
import { demoItems, demoState, isDemoItem } from '../src/fixtures/demoLibrary';

test('demo shelf covers every supported display format without touching real files', () => {
  assert.deepEqual(
    new Set(demoItems.map((item) => item.format)),
    new Set(['cbz', 'cbr', 'pdf', 'epub', 'images', 'text']),
  );
  assert.equal(
    new Set(demoItems.map((item) => item.id)).size,
    demoItems.length,
  );
  assert.ok(demoItems.every((item) => isDemoItem(item.id) && !item.coverUri));
  assert.ok(demoItems.some((item) => item.title.length > 50));
  assert.ok(demoItems.some((item) => !item.author));
  assert.ok(Object.keys(demoState.progress).length >= 2);
});
