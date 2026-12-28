import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyScanKey,
  emptyScanBuffer,
  expireScanBuffer,
  SCAN_IDLE_MS
} from './scan-buffer';

test('appends printable characters and schedules idle expiry', () => {
  const result = applyScanKey(emptyScanBuffer(), '2', 1_000);
  assert.deepEqual(result, {
    type: 'append',
    buffer: '2',
    idleAt: 1_000 + SCAN_IDLE_MS
  });
});

test('Enter with a buffered code submits a lookup', () => {
  const state = { buffer: '2609230012', idleAt: 2_000 };
  assert.deepEqual(applyScanKey(state, 'Enter', 1_500), {
    type: 'submit',
    code: '2609230012'
  });
});

test('Enter with an empty buffer is ignored so focused buttons still work', () => {
  assert.equal(applyScanKey(emptyScanBuffer(), 'Enter', 0).type, 'ignore');
});

test('modifier keys and navigation keys are ignored', () => {
  assert.equal(
    applyScanKey(emptyScanBuffer(), 'a', 0, { ctrlKey: true }).type,
    'ignore'
  );
  assert.equal(applyScanKey(emptyScanBuffer(), 'Escape', 0).type, 'ignore');
  assert.equal(applyScanKey(emptyScanBuffer(), 'Tab', 0).type, 'ignore');
});

test('idle expiry clears a stale buffer', () => {
  const state = { buffer: '26', idleAt: 1_000 };
  assert.deepEqual(expireScanBuffer(state, 999), state);
  assert.deepEqual(expireScanBuffer(state, 1_000), emptyScanBuffer());
});
