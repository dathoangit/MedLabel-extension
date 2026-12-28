export type LookupKind = 'ma-ho-so' | 'ma-benh-an';

export type DetectedCode =
  | { kind: null; code: ''; label: '' }
  | { kind: LookupKind; code: string; label: string };

/**
 * True when YY/MM/DD form a real calendar day (rejects 30/02, 31/04, …).
 * Hospital mã hồ sơ codes use a 20xx year prefix (YY → 2000+YY).
 */
export function isValidHoSoDatePrefix(yymmdd: string): boolean {
  if (!/^\d{6}$/.test(yymmdd)) {
    return false;
  }
  const yy = Number(yymmdd.slice(0, 2));
  const mm = Number(yymmdd.slice(2, 4));
  const dd = Number(yymmdd.slice(4, 6));
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) {
    return false;
  }
  const year = 2000 + yy;
  const date = new Date(Date.UTC(year, mm - 1, dd));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === mm - 1 &&
    date.getUTCDate() === dd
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

  if (/^\d{10}$/.test(code) && isValidHoSoDatePrefix(code.slice(0, 6))) {
    return { kind: 'ma-ho-so', code, label: 'mã hồ sơ' };
  }

  return { kind: 'ma-benh-an', code, label: 'mã bệnh án' };
}
