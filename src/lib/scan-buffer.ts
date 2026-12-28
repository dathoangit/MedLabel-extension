/**
 * Accumulates barcode-scanner keystrokes (rapid digits/characters + Enter)
 * so a modal dialog can start a new lookup instead of activating its
 * focused button.
 */

const SCAN_IDLE_MS = 500;

export type ScanBufferState = {
  buffer: string;
  /** Cleared when the idle timer fires; pass through for the caller to cancel. */
  idleAt: number | null;
};

export function emptyScanBuffer(): ScanBufferState {
  return { buffer: '', idleAt: null };
}

export type ScanKeyResult =
  | { type: 'ignore' }
  | { type: 'append'; buffer: string; idleAt: number }
  | { type: 'submit'; code: string }
  | { type: 'clear' };

/**
 * Interprets one keydown while a label dialog is open.
 * Digits/letters append; Enter with a non-empty buffer submits a lookup code;
 * idle expiry (caller-driven via {@link expireScanBuffer}) clears the buffer.
 */
export function applyScanKey(
  state: ScanBufferState,
  key: string,
  nowMs: number,
  options: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean } = {}
): ScanKeyResult {
  if (options.ctrlKey || options.metaKey || options.altKey) {
    return { type: 'ignore' };
  }

  if (key === 'Enter') {
    const code = state.buffer.trim();
    if (code.length > 0) {
      return { type: 'submit', code };
    }
    return { type: 'ignore' };
  }

  if (key === 'Escape' || key === 'Tab') {
    return { type: 'ignore' };
  }

  // Single printable character (barcode scanners send these one by one).
  if (key.length === 1) {
    return {
      type: 'append',
      buffer: state.buffer + key,
      idleAt: nowMs + SCAN_IDLE_MS
    };
  }

  return { type: 'ignore' };
}

export function expireScanBuffer(
  state: ScanBufferState,
  nowMs: number
): ScanBufferState {
  if (state.idleAt != null && nowMs >= state.idleAt) {
    return emptyScanBuffer();
  }
  return state;
}

export { SCAN_IDLE_MS };
