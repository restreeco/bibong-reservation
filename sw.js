const CACHE_NAME = 'bibong-res-pwa-v10';
const ASSETS = [
  '/bibong-reservation/',
  '/bibong-reservation/index.html',
  '/bibong-reservation/manifest.webmanifest',
  '/bibong-reservation/icon-192.png',
  '/bibong-reservation/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  if (event.request.method !== 'GET' || url.includes('script.google.com') || url.includes('googleusercontent.com')) {
    return;
  }
  const isNav = event.request.mode === 'navigate' || url.endsWith('/bibong-reservation/') || url.endsWith('.html');
  event.respondWith(
    fetch(event.request, isNav ? { cache: 'no-cache' } : undefined)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
