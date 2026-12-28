import assert from 'node:assert/strict';
import test from 'node:test';
import { createScannerInput } from './scanner-input';

function keyEvent(
  key: string,
  overrides: Partial<KeyboardEvent> = {}
): KeyboardEvent {
  const event = {
    key,
    isComposing: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    preventDefault() {
      /* no-op for unit tests */
    },
    stopPropagation() {
      /* no-op for unit tests */
    },
    ...overrides
  };
  return event as KeyboardEvent;
}

test('buffers rapid keystrokes and emits the code on Enter', () => {
  const scans: string[] = [];
  const scanner = createScannerInput({
    gapMs: 80,
    onScan: (code) => scans.push(code)
  });

  for (const ch of '2609230012') {
    assert.equal(scanner.handleKeydown(keyEvent(ch)), true);
  }
  assert.equal(scanner.handleKeydown(keyEvent('Enter')), true);
  assert.deepEqual(scans, ['2609230012']);
});

test('does not steal a plain Enter when the buffer is empty', () => {
  const scans: string[] = [];
  const scanner = createScannerInput({
    onScan: (code) => scans.push(code)
  });

  assert.equal(scanner.handleKeydown(keyEvent('Enter')), false);
  assert.deepEqual(scans, []);
});

test('starts a new buffer after an idle gap', async () => {
  const scans: string[] = [];
  const scanner = createScannerInput({
    gapMs: 30,
    onScan: (code) => scans.push(code)
  });

  assert.equal(scanner.handleKeydown(keyEvent('1')), true);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(scanner.handleKeydown(keyEvent('2')), true);
  assert.equal(scanner.handleKeydown(keyEvent('Enter')), true);
  assert.deepEqual(scans, ['2']);
});

test('ignores modified keystrokes', () => {
  const scans: string[] = [];
  const scanner = createScannerInput({
    onScan: (code) => scans.push(code)
  });

  assert.equal(scanner.handleKeydown(keyEvent('a', { ctrlKey: true })), false);
  assert.equal(scanner.handleKeydown(keyEvent('Enter')), false);
  assert.deepEqual(scans, []);
});
