const SCOPE = self.registration.scope;
const PREFIX = `more-game:${SCOPE}:`;
const CACHE = PREFIX + "unified-e2120cde3a7d7daa";
const FILES = ["icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","manifest.webmanifest","register.js"].map(file => new URL(file, SCOPE).href);
const INDEX = new URL('index.html', SCOPE).href;
const ROOT = new URL('./', SCOPE).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'})));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

// Do not force activation while an older game is still open.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys())
      .filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const canonical = new URL(url.pathname, url.origin).href;
  if (request.mode === 'navigate' && (canonical === ROOT || canonical === INDEX)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(INDEX)) || fetch(request);
    })());
  } else if (FILES.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request)) || fetch(request);
    })());
  }
});
