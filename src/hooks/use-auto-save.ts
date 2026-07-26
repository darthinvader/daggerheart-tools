import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { useSyncRef } from './use-sync-ref';

const AUTO_SAVE_DELAY = 1000;

interface UseAutoSaveOptions<T> {
  /** Function to perform the save */
  onSave: (data: T) => Promise<void>;
  /** Called when save starts (for UI indicators) */
  onSaveStart?: () => void;
  /** Called when there are pending unsaved changes */
  onPendingChange?: () => void;
  /** Delay in ms before auto-save triggers (default: 1000) */
  delay?: number;
  /** Merge patches into pending state instead of replacing (e.g. deep-merge saves). */
  mergePending?: (pending: T, update: T) => T;
  /** Starting pending value when using mergePending */
  initialPending?: T;
}

/** Pending value is non-null and not an empty merge-pending patch. */
function hasSavablePending<T>(
  pending: T | null,
  mergePending: ((pending: T, update: T) => T) | undefined
): pending is T {
  if (pending === null) return false;
  if (
    mergePending &&
    typeof pending === 'object' &&
    Object.keys(pending as object).length === 0
  ) {
    return false;
  }
  return true;
}

/** Log + toast a save failure (sync conflicts surface via their own UI). */
function reportSaveError(error: unknown): void {
  console.error(
    '[useAutoSave] Failed to save:',
    error instanceof Error ? error.message : error
  );
  if (
    !(error instanceof Error && error.name === 'CharacterSyncConflictError')
  ) {
    toast.error('Failed to save — please try again');
  }
}

/**
 * Hook for auto-saving data with debounce.
 * Resets the timer on every data change and triggers save after delay.
 * Also provides a flush function to save immediately (useful for blur).
 */
export function useAutoSave<T>({
  onSave,
  onSaveStart,
  onPendingChange,
  delay = AUTO_SAVE_DELAY,
  mergePending,
  initialPending,
}: UseAutoSaveOptions<T>) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingDataRef = useRef<T | null>(null);
  const isMountedRef = useRef(true);

  const onSaveRef = useSyncRef(onSave);
  const onSaveStartRef = useSyncRef(onSaveStart);
  const onPendingChangeRef = useSyncRef(onPendingChange);

  const readPending = useCallback((): T | null => {
    if (pendingDataRef.current !== null) return pendingDataRef.current;
    return initialPending ?? null;
  }, [initialPending]);

  const clearPending = useCallback(() => {
    pendingDataRef.current = initialPending ?? null;
  }, [initialPending]);

  const runSave = useCallback(
    async (pending: T) => {
      onSaveStartRef.current?.();
      try {
        await onSaveRef.current(pending);
      } catch (error) {
        if (isMountedRef.current) {
          reportSaveError(error);
        }
        throw error;
      }
    },
    [onSaveRef, onSaveStartRef]
  );

  const flushPending = useCallback(() => {
    const pending = readPending();
    if (!hasSavablePending(pending, mergePending)) return;
    pendingDataRef.current = null;
    void runSave(pending).catch(() => {});
  }, [mergePending, readPending, runSave]);

  const scheduleAutoSave = useCallback(
    (newData: T) => {
      if (mergePending) {
        const base = readPending() ?? initialPending ?? newData;
        pendingDataRef.current = mergePending(base, newData);
      } else {
        pendingDataRef.current = newData;
      }

      onPendingChangeRef.current?.();

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        if (!isMountedRef.current) return;
        flushPending();
      }, delay);
    },
    [
      delay,
      initialPending,
      mergePending,
      onPendingChangeRef,
      readPending,
      flushPending,
    ]
  );

  const flush = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    flushPending();
  }, [flushPending]);

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    clearPending();
  }, [clearPending]);

  const hasPendingChanges = useCallback(
    () => hasSavablePending(readPending(), mergePending),
    [mergePending, readPending]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  return {
    scheduleAutoSave,
    flush,
    cancel,
    hasPendingChanges,
  };
}
