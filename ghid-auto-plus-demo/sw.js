const CACHE='ghid-auto-plus-mvp-4';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./checklist-auto.html','./confidentialitate.html','./termeni.html'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('ghid-auto-plus-') && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML paginile sunt verificate mai întâi online, ca să nu rămână blocate
  // pe o versiune veche. Cache-ul este folosit doar dacă rețeaua nu răspunde.
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
        }
        return response;
      }).catch(() => caches.match(request).then(cached => {
        if (cached) return cached;
        const isApp = url.pathname.endsWith('/ghid-auto-plus-demo/') ||
          url.pathname.endsWith('/ghid-auto-plus-demo/index.html');
        return isApp ? caches.match('./index.html') : Response.error();
      }))
    );
    return;
  }

  // Resursele statice rămân disponibile și offline.
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
      }
      return response;
    }))
  );
});
