import { useCallback, useEffect, useRef, useState } from 'react';

/** Keep this much main-content space reachable so panels can't swallow the view. */
const MAIN_CONTENT_RESERVE = 280;

interface UseResizableWidthOptions {
  storageKey: string;
  defaultWidth: number;
  minWidth?: number;
  /** Which edge of the main content the panel sits on: 'right' panels grow when the handle moves left, 'left' panels grow when it moves right. */
  side: 'left' | 'right';
}

function viewportMax(minWidth: number): number {
  if (typeof window === 'undefined') return minWidth;
  return Math.max(minWidth, window.innerWidth - MAIN_CONTENT_RESERVE);
}

function clamp(value: number, minWidth: number, maxWidth: number): number {
  return Math.min(maxWidth, Math.max(minWidth, value));
}

/**
 * Pointer-drag column resizer with localStorage persistence.
 * Max width tracks the viewport (window minus MAIN_CONTENT_RESERVE) instead of
 * a fixed cap, so users can widen panels as far as their screen allows.
 */
export function useResizableWidth({
  storageKey,
  defaultWidth,
  minWidth = 240,
  side,
}: UseResizableWidthOptions) {
  const [maxWidth, setMaxWidth] = useState(() => viewportMax(minWidth));
  const [width, setWidth] = useState(() => {
    if (typeof window === 'undefined') return defaultWidth;
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN;
      if (Number.isNaN(parsed)) return defaultWidth;
      return clamp(parsed, minWidth, viewportMax(minWidth));
    } catch {
      return defaultWidth;
    }
  });
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(defaultWidth);

  useEffect(() => {
    const onWindowResize = () => setMaxWidth(viewportMax(minWidth));
    window.addEventListener('resize', onWindowResize);
    return () => window.removeEventListener('resize', onWindowResize);
  }, [minWidth]);

  // State keeps the user's chosen width (restores on larger viewports);
  // the exposed width is clamped when the viewport shrinks below it.
  const clampedWidth = clamp(width, minWidth, maxWidth);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(width));
    } catch {
      // ignore quota / private mode
    }
  }, [storageKey, width]);

  const onResizePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      draggingRef.current = true;
      startXRef.current = event.clientX;
      startWidthRef.current = clampedWidth;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.preventDefault();
    },
    [clampedWidth]
  );

  const onResizePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      const raw =
        side === 'right'
          ? startXRef.current - event.clientX
          : event.clientX - startXRef.current;
      setWidth(
        clamp(startWidthRef.current + raw, minWidth, viewportMax(minWidth))
      );
    },
    [minWidth, side]
  );

  const onResizePointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      event.currentTarget.releasePointerCapture(event.pointerId);
    },
    []
  );

  const resetWidth = useCallback(() => setWidth(defaultWidth), [defaultWidth]);

  return {
    width: clampedWidth,
    minWidth,
    maxWidth,
    handleProps: {
      onPointerDown: onResizePointerDown,
      onPointerMove: onResizePointerMove,
      onPointerUp: onResizePointerUp,
      onDoubleClick: resetWidth,
    },
    resetWidth,
  };
}

const INSPECTOR_STORAGE_KEY = 'gm-battle-inspector-width';

/** Battle inspector (right-docked): same behavior, viewport-driven max. */
export function useInspectorWidth() {
  return useResizableWidth({
    storageKey: INSPECTOR_STORAGE_KEY,
    defaultWidth: 320,
    minWidth: 240,
    side: 'right',
  });
}
