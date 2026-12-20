// Minimal service worker: enough for Chrome to treat the app as installable,
// and deliberately conservative so a new build is never hidden by the cache.
//   icons / manifest -> cache-first (they rarely change, and they must be there
//                       when Android paints the home-screen icon)
//   everything else  -> network-first with {cache: 'no-store'}, so the page a
//                       person opens is always the build on the server
const CACHE = 'dekho-icons-v1';
const ICONS = ['./icon-192.png', './icon-512.png', './maskable-512.png', './manifest.json'];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await Promise.all(ICONS.map((url) => cache.add(url).catch(() => {})));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    const isIcon = /\.(png|jpe?g|webp|svg|ico)$/i.test(url.pathname) || url.pathname.endsWith('/manifest.json');

    if (isIcon) {
        event.respondWith((async () => {
            const hit = await caches.match(request);
            if (hit) return hit;
            const response = await fetch(request);
            if (response && response.ok) {
                const copy = response.clone();
                caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {});
            }
            return response;
        })());
        return;
    }

    event.respondWith((async () => {
        try {
            return await fetch(request, { cache: 'no-store' });
        } catch (e) {
            const hit = await caches.match(request);
            if (hit) return hit;
            const shell = await caches.match('./index.html');
            if (shell) return shell;
            throw e;
        }
    })());
});
