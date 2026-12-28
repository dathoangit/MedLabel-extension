import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isPrintLocked,
  resetPrintLockForTests,
  withPrintLock
} from './print-lock';

test('withPrintLock drops overlapping callers', async () => {
  resetPrintLockForTests();
  let started = 0;
  let finished = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  const first = withPrintLock(async () => {
    started += 1;
    await gate;
    finished += 1;
  });

  // First caller holds the lock; second must be ignored.
  await Promise.resolve();
  assert.equal(isPrintLocked(), true);
  const second = await withPrintLock(async () => {
    started += 1;
  });
  assert.equal(second, false);
  assert.equal(started, 1);

  release();
  assert.equal(await first, true);
  assert.equal(finished, 1);
  assert.equal(isPrintLocked(), false);

  const third = await withPrintLock(async () => {
    started += 1;
  });
  assert.equal(third, true);
  assert.equal(started, 2);
});
