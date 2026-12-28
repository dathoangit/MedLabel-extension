/**
 * Wedge barcode scanners type characters quickly, then send Enter.
 * Buffer those keystrokes so a focused button cannot steal the scan.
 */
export type ScannerInputOptions = {
  /** Max idle gap between keystrokes that still belongs to one scan. */
  gapMs?: number;
  onScan: (code: string) => void;
};

export type ScannerInput = {
  /** Returns true when the event was consumed as part of a scan. */
  handleKeydown: (event: KeyboardEvent) => boolean;
  reset: () => void;
};

export function createScannerInput(options: ScannerInputOptions): ScannerInput {
  const gapMs = options.gapMs ?? 120;
  let buffer = '';
  let lastAt = 0;
  let idleTimer: ReturnType<typeof setTimeout> | null = null;

  const clearIdleTimer = (): void => {
    if (idleTimer !== null) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  };

  const reset = (): void => {
    buffer = '';
    lastAt = 0;
    clearIdleTimer();
  };

  const armIdleReset = (): void => {
    clearIdleTimer();
    idleTimer = setTimeout(reset, gapMs + 40);
  };

  const handleKeydown = (event: KeyboardEvent): boolean => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return false;
    }

    const now = Date.now();
    if (lastAt > 0 && now - lastAt > gapMs) {
      buffer = '';
    }
    lastAt = now;

    if (event.key === 'Enter') {
      if (buffer.length === 0) {
        return false;
      }
      const code = buffer;
      reset();
      event.preventDefault();
      event.stopPropagation();
      options.onScan(code);
      return true;
    }

    // Scanners send one printable character at a time (usually digits).
    if (event.key.length === 1 && event.key !== ' ') {
      buffer += event.key;
      event.preventDefault();
      armIdleReset();
      return true;
    }

    return false;
  };

  return { handleKeydown, reset };
}
