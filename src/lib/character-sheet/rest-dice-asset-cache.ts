import { resolveRestDiceAssetPath } from '@/lib/character-sheet/rest-dice-prefs';

/** Bump when asset layout changes — old caches are dropped by the service worker. */
export const REST_DICE_ASSET_CACHE_VERSION = 1;

export function isRemoteRestDiceAssetPath(assetPath: string): boolean {
  return /^https?:\/\//.test(assetPath);
}

/** Persistent CacheStorage bucket keyed by CDN host. */
export function restDiceAssetCacheName(assetPath: string): string | null {
  if (!isRemoteRestDiceAssetPath(assetPath)) return null;
  try {
    const host = new URL(assetPath).hostname.replace(/\./g, '-');
    return `rest-dice-assets-v${REST_DICE_ASSET_CACHE_VERSION}-${host}`;
  } catch {
    return null;
  }
}

export function isRestDiceAssetUrl(url: string): boolean {
  return (
    url.includes('/dice-box-threejs/') &&
    url.includes('/storage/v1/object/public/')
  );
}

export type RestDiceCacheStoreResult = 'hit' | 'stored' | 'skipped';

/** Store one asset in CacheStorage (shared with the rest-dice service worker). */
export async function cacheRestDiceAsset(
  url: string,
  cacheName: string
): Promise<RestDiceCacheStoreResult> {
  if (typeof caches === 'undefined') return 'skipped';
  try {
    const cache = await caches.open(cacheName);
    const existing = await cache.match(url);
    if (existing) return 'hit';

    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) return 'skipped';

    await cache.put(url, response.clone());
    return 'stored';
  } catch {
    return 'skipped';
  }
}

let registerPromise: Promise<void> | null = null;

/**
 * Register the dice asset service worker so Audio/WebGL loads use CacheStorage
 * across sessions (not just the in-memory HTTP cache for the tab).
 */
export function ensureRestDiceAssetCache(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  const assetPath = resolveRestDiceAssetPath();
  if (!isRemoteRestDiceAssetPath(assetPath)) return Promise.resolve();
  if (!('serviceWorker' in navigator)) return Promise.resolve();

  registerPromise ??= navigator.serviceWorker
    .register('/rest-dice-sw.js')
    .then(() => undefined)
    .catch(error => {
      registerPromise = null;
      console.warn('Rest dice asset cache registration failed:', error);
    });

  return registerPromise;
}
