import assert from 'node:assert/strict';
import test from 'node:test';
import { computeFitScale } from './preview-scale';

test('keeps scale at 1 when the panel is wide enough', () => {
  assert.equal(computeFitScale(500, 393), 1);
});

test('scales down to fit a narrow side panel without overflowing', () => {
  const scale = computeFitScale(320, 393);
  assert.ok(scale < 1);
  assert.equal(scale, 320 / 393);
  assert.ok(scale * 393 <= 320 + 0.001);
});

test('never exceeds maxScale or drops below minScale', () => {
  assert.equal(computeFitScale(800, 100, { maxScale: 1 }), 1);
  assert.equal(computeFitScale(10, 1000, { minScale: 0.2 }), 0.2);
});

test('returns maxScale when sizes are not measurable yet', () => {
  assert.equal(computeFitScale(0, 393), 1);
  assert.equal(computeFitScale(320, 0), 1);
});
