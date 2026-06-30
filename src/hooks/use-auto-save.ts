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
          console.error(
            '[useAutoSave] Failed to save:',
            error instanceof Error ? error.message : error
          );
          if (
            !(
              error instanceof Error &&
              error.name === 'CharacterSyncConflictError'
            )
          ) {
            toast.error('Failed to save — please try again');
          }
        }
        throw error;
      }
    },
    [onSaveRef, onSaveStartRef]
  );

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
        const pending = readPending();
        if (!isMountedRef.current || pending === null) return;
        if (
          mergePending &&
          typeof pending === 'object' &&
          pending !== null &&
          Object.keys(pending as object).length === 0
        ) {
          return;
        }

        pendingDataRef.current = null;
        void runSave(pending).catch(() => {});
      }, delay);
    },
    [
      delay,
      initialPending,
      mergePending,
      onPendingChangeRef,
      readPending,
      runSave,
    ]
  );

  const flush = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const pending = readPending();
    if (pending === null) return;
    if (
      mergePending &&
      typeof pending === 'object' &&
      pending !== null &&
      Object.keys(pending as object).length === 0
    ) {
      return;
    }

    pendingDataRef.current = null;
    void runSave(pending).catch(() => {});
  }, [mergePending, readPending, runSave]);

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    clearPending();
  }, [clearPending]);

  const hasPendingChanges = useCallback(() => {
    const pending = readPending();
    if (pending === null) return false;
    if (
      mergePending &&
      typeof pending === 'object' &&
      pending !== null &&
      Object.keys(pending as object).length === 0
    ) {
      return false;
    }
    return true;
  }, [mergePending, readPending]);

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
