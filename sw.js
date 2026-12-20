// Minimal service worker: enough for Chrome to treat the app as installable,
// and deliberately conservative so a new build is never hidden by the cache.
//   icons / manifest / fonts -> cache-first (they rarely change, and the fonts
//                       must be there offline so the app keeps its typeface)
//   everything else  -> network-first with {cache: 'no-store'}, so the page a
//                       person opens is always the build on the server
const CACHE = 'dekho-assets-v2';
const PRECACHE = [
    './icon-192.png',
    './icon-512.png',
    './maskable-512.png',
    './manifest.json',
    './fonts/figtree-latin.woff2',
    './fonts/noto-devanagari.woff2'
];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => {})));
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

    const isAsset = /\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname) || url.pathname.endsWith('/manifest.json');

    if (isAsset) {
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
