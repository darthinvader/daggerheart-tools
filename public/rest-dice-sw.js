/**
 * Cache-first handler for Supabase dice-box CDN assets.
 * Populated by rest-dice-prefetch.ts; serves rolls on repeat visits.
 */
const CACHE_VERSION = 1;

function isRestDiceAssetUrl(url) {
  return (
    url.includes('/dice-box-threejs/') &&
    url.includes('/storage/v1/object/public/')
  );
}

function cacheNameFor(url) {
  const host = new URL(url).hostname.replace(/\./g, '-');
  return `rest-dice-assets-v${CACHE_VERSION}-${host}`;
}

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(
              key =>
                key.startsWith('rest-dice-assets-v') &&
                !key.startsWith(`rest-dice-assets-v${CACHE_VERSION}-`)
            )
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (!isRestDiceAssetUrl(request.url)) return;

  event.respondWith(
    caches.open(cacheNameFor(request.url)).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;

      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    })
  );
});
