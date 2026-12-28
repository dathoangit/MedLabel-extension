/**
 * Drop overlapping print triggers (double-clicks / rapid barcode Enter).
 * Kept free of Chrome APIs so unit tests can run under the Node tsconfig.
 */

let printLocked = false;

/** @internal Exposed for unit tests. */
export function isPrintLocked(): boolean {
  return printLocked;
}

/** @internal Exposed for unit tests. */
export function resetPrintLockForTests(): void {
  printLocked = false;
}

/**
 * Runs `work` only when no other print is in flight. Concurrent callers are
 * ignored so rapid clicks cannot open multiple print windows.
 */
export async function withPrintLock(
  work: () => Promise<void>
): Promise<boolean> {
  if (printLocked) {
    return false;
  }
  printLocked = true;
  try {
    await work();
    return true;
  } finally {
    printLocked = false;
  }
}
