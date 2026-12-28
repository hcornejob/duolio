const CACHE_NAME = '__DUOLIO_CACHE_VERSION__';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

/**
 * Estrategias de caché:
 * - Navegaciones (mode === 'navigate'): network-first con cache: 'no-cache'
 *   y respaldo en caché a request o scope raíz si no hay red.
 * - Archivos .json (unidad_01_en.json, unidad_01_pt.json, etc.): network-first
 *   con cache: 'no-store' para reflejar ediciones de inmediato.
 * - Archivos .mp3 en /assets/audio/: cache-first para reproducción offline rápida
 *   (solo guarda respuestas HTTP 200 completas para evitar error con 206 Partial Content).
 * - Resto de peticiones GET del mismo origen: network-first con respaldo en caché.
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request.url, {
            cache: 'no-cache',
            credentials: 'same-origin',
          });
          if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(self.registration.scope, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached =
            (await caches.match(request)) ||
            (await caches.match(self.registration.scope));
          if (cached) return cached;
          return new Response('Sin conexión', {
            status: 503,
            statusText: 'Service Unavailable',
          });
        }
      })()
    );
    return;
  }

  const isJsonData = url.pathname.endsWith('.json');
  const isAudioAsset =
    url.pathname.includes('/assets/audio/') && url.pathname.endsWith('.mp3');

  if (isAudioAsset) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;

        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.status === 200) {
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      try {
        const networkResponse = await fetch(
          isJsonData ? new Request(request, { cache: 'no-store' }) : request
        );
        if (networkResponse && networkResponse.status === 200) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      } catch {
        const cached = await caches.match(request);
        if (cached) return cached;
        return Response.error();
      }
    })()
  );
});
