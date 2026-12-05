// App shell cache: the app opens instantly and works with no signal.
// Files are served from the cache and refreshed in the background.
const CACHE = 'diari-v10';
const ASSETS = [
  './', 'llibreta.css', 'app.css', 'app.js', 'merge.js', 'crypto.js',
  'manifest.webmanifest', 'manifest-full.webmanifest',
  'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/ahn-400.woff2', 'fonts/ahn-600.woff2', 'fonts/ahn-700.woff2', 'fonts/besley-700.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = req.mode === 'navigate' ? './' : req;
    const hit = await cache.match(key, { ignoreSearch: true });
    const fresh = fetch(req)
      .then((res) => { if (res && res.ok) cache.put(key, res.clone()); return res; })
      .catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || new Response('Sense connexió', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  })());
});
