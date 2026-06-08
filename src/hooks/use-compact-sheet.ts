import * as React from 'react';

/** Matches Tailwind `lg:` — bottom nav + compact sheet layout. */
const COMPACT_SHEET_BREAKPOINT = 1024;

/**
 * True when the character sheet uses mobile bottom nav (below `lg`).
 * Aligns JS behavior with `lg:hidden` / `has-bottom-nav` CSS.
 */
export function useCompactSheet() {
  const [isCompact, setIsCompact] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < COMPACT_SHEET_BREAKPOINT;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(
      `(max-width: ${COMPACT_SHEET_BREAKPOINT - 1}px)`
    );
    const onChange = (e: MediaQueryListEvent) => {
      setIsCompact(e.matches);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isCompact;
}
