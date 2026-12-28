export type LookupKind = 'ma-ho-so' | 'ma-benh-an';

export type DetectedCode =
  | { kind: null; code: ''; label: '' }
  | { kind: LookupKind; code: string; label: string };

/**
 * True when `yymmdd` is a real calendar date (rejects 30/02, 31/04, …).
 * Year is interpreted as 2000+YY — enough to validate month lengths and
 * leap days for mã hồ sơ prefixes.
 */
export function isValidYymmddPrefix(yymmdd: string): boolean {
  if (!/^\d{6}$/.test(yymmdd)) {
    return false;
  }
  const year = 2000 + Number(yymmdd.slice(0, 2));
  const month = Number(yymmdd.slice(2, 4));
  const day = Number(yymmdd.slice(4, 6));
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/**
 * Same rule as the server's parseMaHoSo:
 * 10 digits + valid YYMMDD date prefix → mã hồ sơ; else mã bệnh án.
 */
export function detectCodeKind(raw: string): DetectedCode {
  const code = raw.trim();
  if (!code) {
    return { kind: null, code: '', label: '' };
  }

  if (/^\d{10}$/.test(code) && isValidYymmddPrefix(code.slice(0, 6))) {
    return { kind: 'ma-ho-so', code, label: 'mã hồ sơ' };
  }

  return { kind: 'ma-benh-an', code, label: 'mã bệnh án' };
}
