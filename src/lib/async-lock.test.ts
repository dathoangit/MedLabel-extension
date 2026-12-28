import assert from 'node:assert/strict';
import test from 'node:test';
import { createAsyncLock } from './async-lock';

test('runs the first caller and skips overlapping callers', async () => {
  const lock = createAsyncLock();
  let started = 0;
  let finished = 0;

  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  const first = lock.tryRun(async () => {
    started += 1;
    await gate;
    finished += 1;
  });

  assert.equal(lock.busy, true);
  const second = await lock.tryRun(async () => {
    started += 1;
  });
  assert.equal(second, 'busy');
  assert.equal(started, 1);

  release();
  assert.equal(await first, 'ran');
  assert.equal(finished, 1);
  assert.equal(lock.busy, false);

  const third = await lock.tryRun(async () => {
    started += 1;
  });
  assert.equal(third, 'ran');
  assert.equal(started, 2);
});
