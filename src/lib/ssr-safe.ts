/**
 * SSR-safe browser API wrappers.
 * All browser-only APIs (localStorage, window, etc.) MUST go through these.
 */
const isClient =
  typeof window !== 'undefined' && typeof localStorage !== 'undefined';

export const browserStorage = {
  getItem(key: string): string | null {
    if (!isClient) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    if (!isClient) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      /* quota exceeded */
    }
  },
  removeItem(key: string): void {
    if (!isClient) return;
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const browserWindow = {
  get document(): Document | undefined {
    return isClient ? window.document : undefined;
  },
  get matchMedia(): ((query: string) => MediaQueryList) | undefined {
    return isClient ? window.matchMedia.bind(window) : undefined;
  },
};
