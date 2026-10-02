import test from 'node:test';
import assert from 'node:assert/strict';
import { containedRect } from '../src/reader/engine/geometry';
import { pageFitTransform } from '../src/reader/engine/pageFit';

test('landscape width fitting shows the top of a portrait page, within pan bounds', () => {
  const rect = containedRect(800, 400, 1000, 1500);
  const fit = pageFitTransform(rect, 800, 400, true);
  assert.equal(rect.width * fit.scale, 800);
  assert.equal(200 + (rect.y - 200) * fit.scale + fit.y, 0);
  assert.equal(fit.y, (rect.height * fit.scale - 400) / 2);
});
test('fit page preserves the whole image and wide artwork needs no extra zoom', () => {
  const portrait = containedRect(800, 400, 1000, 1500);
  assert.deepEqual(pageFitTransform(portrait, 800, 400, false), {
    scale: 1,
    x: 0,
    y: 0,
  });
  const spread = containedRect(800, 400, 2000, 800);
  assert.deepEqual(pageFitTransform(spread, 800, 400, true), {
    scale: 1,
    x: 0,
    y: 0,
  });
});
