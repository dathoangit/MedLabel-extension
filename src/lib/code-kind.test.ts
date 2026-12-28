import assert from 'node:assert/strict';
import test from 'node:test';
import { detectCodeKind, isValidYymmddPrefix } from './code-kind';

test('treats 10 digits with a valid YYMMDD prefix as mã hồ sơ', () => {
  assert.equal(detectCodeKind('2609230012').kind, 'ma-ho-so');
  assert.equal(detectCodeKind(' 2609230012 ').code, '2609230012');
});

test('falls back to mã bệnh án for other codes', () => {
  assert.equal(detectCodeKind('2641600').kind, 'ma-benh-an');
  assert.equal(detectCodeKind('2613990012').kind, 'ma-benh-an');
  assert.equal(detectCodeKind('2609320012').kind, 'ma-benh-an');
});

test('rejects impossible calendar dates such as 30/02', () => {
  assert.equal(isValidYymmddPrefix('260230'), false);
  assert.equal(detectCodeKind('2602300001').kind, 'ma-benh-an');
  assert.equal(isValidYymmddPrefix('260229'), false); // 2026 is not a leap year
  assert.equal(isValidYymmddPrefix('240229'), true); // 2024 is a leap year
  assert.equal(detectCodeKind('2402290001').kind, 'ma-ho-so');
  assert.equal(isValidYymmddPrefix('260431'), false); // April has 30 days
});

test('returns no kind for blank input', () => {
  assert.equal(detectCodeKind('   ').kind, null);
});
