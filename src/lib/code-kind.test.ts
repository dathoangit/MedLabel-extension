import assert from 'node:assert/strict';
import test from 'node:test';
import { detectCodeKind, isValidHoSoDatePrefix } from './code-kind';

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
  assert.equal(isValidHoSoDatePrefix('260230'), false);
  assert.equal(detectCodeKind('2602300001').kind, 'ma-benh-an');
  assert.equal(isValidHoSoDatePrefix('260431'), false);
  assert.equal(detectCodeKind('2604310001').kind, 'ma-benh-an');
  assert.equal(isValidHoSoDatePrefix('260229'), false);
  assert.equal(isValidHoSoDatePrefix('240229'), true);
});

test('returns no kind for blank input', () => {
  assert.equal(detectCodeKind('   ').kind, null);
});
