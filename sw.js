const CACHE_NAME = 'cinerolete-500-shell-v11';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon.svg',
  './icons/awards/oscar.svg',
  './icons/awards/cannes.svg',
  './icons/awards/golden-globe.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept TMDB API calls or external cross-origin requests
  if (url.origin !== self.location.origin) return;

  // Network-first for top500.json so catalog updates appear immediately
  if (url.pathname.endsWith('/data/top500.json') || url.pathname.endsWith('top500.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./data/top500.json', copy));
          }
          return response;
        })
        .catch(() => caches.match('./data/top500.json'))
    );
    return;
  }

  // Network-first for JSON catalogs so updates appear immediately
  if (
    url.pathname.endsWith('/data/top500.json') ||
    url.pathname.endsWith('top500.json') ||
    url.pathname.endsWith('/data/1001-2026.json') ||
    url.pathname.endsWith('1001-2026.json')
  ) {
    const cacheKey = url.pathname.endsWith('1001-2026.json')
      ? './data/1001-2026.json'
      : './data/top500.json';
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          }
          return response;
        })
        .catch(() => caches.match(cacheKey))
    );
    return;
  }
  
  // Cache-first with background refresh for app shell
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkRes) => {
          if (networkRes && networkRes.ok && networkRes.type === 'basic') {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkRes;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
