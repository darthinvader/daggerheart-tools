import * as React from 'react';

const MOBILE_BREAKPOINT = 768;

let coarseSnapshot = false;
let mqlReady = false;
const coarseListeners = new Set<() => void>();

function readCoarsePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
}

function ensureCoarseMediaListener(): void {
  if (mqlReady || typeof window === 'undefined' || !window.matchMedia) return;
  mqlReady = true;
  coarseSnapshot = readCoarsePointer();
  const mql = window.matchMedia('(pointer: coarse)');
  const onChange = () => {
    coarseSnapshot = mql.matches;
    for (const listener of coarseListeners) listener();
  };
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', onChange);
    return;
  }
  type LegacyMql = MediaQueryList & {
    addListener?: (fn: (e: MediaQueryListEvent) => void) => void;
  };
  (mql as LegacyMql).addListener?.(onChange);
}

/** Reset module singleton between tests. */
export function resetCoarsePointerStateForTests(): void {
  coarseSnapshot = false;
  mqlReady = false;
  coarseListeners.clear();
}

/** Hook to detect if the user is on a mobile viewport. */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < MOBILE_BREAKPOINT;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

/** Detects coarse pointer (touch). One shared media-query listener for the app. */
export function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = React.useState(() => {
    ensureCoarseMediaListener();
    return coarseSnapshot;
  });

  React.useEffect(() => {
    ensureCoarseMediaListener();
    const listener = () => setCoarse(coarseSnapshot);
    coarseListeners.add(listener);
    return () => {
      coarseListeners.delete(listener);
    };
  }, []);

  return coarse;
}
