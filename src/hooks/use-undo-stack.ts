import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { MAX_UNDO_DEPTH } from '@/lib/undo';
import type { UndoEntryMeta } from '@/lib/undo';
import { generateId } from '@/lib/utils';

import { useSyncRef } from './use-sync-ref';

interface UndoEntry<TSnapshot> {
  meta: UndoEntryMeta;
  snapshot: TSnapshot;
}

/** Wrap an action so it pushes an undo snapshot before running. */
export function wrapUndoAction<T extends (...args: never[]) => unknown>(
  pushUndo: (label: string) => void,
  label: string,
  fn: T
): T {
  return ((...args: Parameters<T>) => {
    pushUndo(label);
    return fn(...args);
  }) as T;
}

export interface UseUndoStackOptions<TSnapshot> {
  capture: () => TSnapshot;
  restore: (snapshot: TSnapshot) => void;
  /** Coalesce rapid pushUndo calls that share the same label. */
  debounceSameLabelMs?: number;
  onApplied?: (action: 'undo' | 'redo', label: string) => void;
}

export function useUndoStack<TSnapshot>({
  capture,
  restore,
  debounceSameLabelMs,
  onApplied,
}: UseUndoStackOptions<TSnapshot>) {
  const [past, setPast] = useState<UndoEntry<TSnapshot>[]>([]);
  const [future, setFuture] = useState<UndoEntry<TSnapshot>[]>([]);

  const captureRef = useSyncRef(capture);
  const restoreRef = useSyncRef(restore);
  const onAppliedRef = useSyncRef(onApplied);

  const pastRef = useRef(past);
  const futureRef = useRef(future);

  const undoDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastUndoLabelRef = useRef<string | null>(null);

  useEffect(() => {
    pastRef.current = past;
    futureRef.current = future;
  }, [past, future]);

  useEffect(() => {
    return () => {
      if (undoDebounceRef.current) {
        clearTimeout(undoDebounceRef.current);
      }
    };
  }, []);

  const pushUndo = useCallback(
    (label: string) => {
      if (debounceSameLabelMs) {
        if (
          undoDebounceRef.current !== null &&
          lastUndoLabelRef.current === label
        ) {
          clearTimeout(undoDebounceRef.current);
          undoDebounceRef.current = setTimeout(() => {
            lastUndoLabelRef.current = null;
            undoDebounceRef.current = null;
          }, debounceSameLabelMs);
          return;
        }
      }

      const snapshot = captureRef.current();
      const meta: UndoEntryMeta = {
        id: generateId(),
        label,
        timestamp: Date.now(),
      };
      setPast(prev => [{ meta, snapshot }, ...prev].slice(0, MAX_UNDO_DEPTH));
      setFuture([]);

      if (debounceSameLabelMs) {
        lastUndoLabelRef.current = label;
        undoDebounceRef.current = setTimeout(() => {
          lastUndoLabelRef.current = null;
          undoDebounceRef.current = null;
        }, debounceSameLabelMs);
      }
    },
    [captureRef, debounceSameLabelMs]
  );

  const popUndo = useCallback(() => {
    setPast(prev => prev.slice(1));
  }, []);

  const undo = useCallback(() => {
    const prevPast = pastRef.current;
    if (prevPast.length === 0) return;

    const [entry, ...remaining] = prevPast;
    pastRef.current = remaining;
    const current = captureRef.current();
    const currentMeta: UndoEntryMeta = {
      id: generateId(),
      label: entry.meta.label,
      timestamp: Date.now(),
    };

    setPast(remaining);
    setFuture(prev =>
      [{ meta: currentMeta, snapshot: current }, ...prev].slice(
        0,
        MAX_UNDO_DEPTH
      )
    );

    restoreRef.current(entry.snapshot);
    onAppliedRef.current?.('undo', entry.meta.label);
  }, [captureRef, restoreRef, onAppliedRef]);

  const redo = useCallback(() => {
    const prevFuture = futureRef.current;
    if (prevFuture.length === 0) return;

    const [entry, ...remaining] = prevFuture;
    futureRef.current = remaining;
    const current = captureRef.current();
    const currentMeta: UndoEntryMeta = {
      id: generateId(),
      label: entry.meta.label,
      timestamp: Date.now(),
    };

    setFuture(remaining);
    setPast(prev =>
      [{ meta: currentMeta, snapshot: current }, ...prev].slice(
        0,
        MAX_UNDO_DEPTH
      )
    );

    restoreRef.current(entry.snapshot);
    onAppliedRef.current?.('redo', entry.meta.label);
  }, [captureRef, restoreRef, onAppliedRef]);

  const clearHistory = useCallback(() => {
    setPast([]);
    setFuture([]);
  }, []);

  const undoStack = useMemo(() => past.map(entry => entry.meta), [past]);
  const redoStack = useMemo(() => future.map(entry => entry.meta), [future]);

  return {
    past,
    future,
    pushUndo,
    popUndo,
    undo,
    redo,
    clearHistory,
    undoStack,
    redoStack,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
