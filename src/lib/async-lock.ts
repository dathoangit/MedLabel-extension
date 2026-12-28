/**
 * Single-flight lock: overlapping callers are ignored while work is in flight.
 * Used to stop rapid print clicks from opening multiple print windows.
 */
export type AsyncLock = {
  /** True while a run is in progress. */
  readonly busy: boolean;
  /**
   * Runs `fn` if the lock is free.
   * Returns `'ran'` when this call executed the work, `'busy'` when skipped.
   */
  tryRun: (fn: () => Promise<void>) => Promise<'ran' | 'busy'>;
};

export function createAsyncLock(): AsyncLock {
  let busy = false;

  return {
    get busy() {
      return busy;
    },
    async tryRun(fn: () => Promise<void>): Promise<'ran' | 'busy'> {
      if (busy) {
        return 'busy';
      }
      busy = true;
      try {
        await fn();
        return 'ran';
      } finally {
        busy = false;
      }
    }
  };
}
