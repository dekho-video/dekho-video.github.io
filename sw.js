// Minimal service worker: enough for Chrome to treat the app as installable,
// and deliberately conservative so a new build is never hidden by the cache.
//   icons / manifest / fonts -> cache-first, precached at install
//   page (navigation)       -> network-first, with the shell kept in the cache
//                              so the app opens with no connection at all
const CACHE = 'dekho-assets-v10';
const SHELL = ['./', './index.html'];
const PRECACHE = [
    './icon-192.png', './icon-512.png', './maskable-512.png', './manifest.json',
    // Self-hosted fonts: cached at install so the installed app keeps its type
    // face with no network at all.
    './fonts/figtree-latin.woff2', './fonts/noto-devanagari.woff2',
    ...SHELL,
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

async function shell() {
    const cache = await caches.open(CACHE);
    return (await cache.match('./index.html')) || (await cache.match('./')) || (await caches.match('./index.html')) || (await caches.match('./'));
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // The page itself: always try the network first so a new build wins, then
    // fall back to the shell we kept at install time.
    if (request.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                const fresh = await fetch(request, { cache: 'no-store' });
                if (fresh && fresh.ok) {
                    const copy = fresh.clone();
                    const cache = await caches.open(CACHE);
                    cache.put('./index.html', copy.clone()).catch(() => {});
                    cache.put('./', copy).catch(() => {});
                }
                return fresh;
            } catch (e) {
                const cached = await shell();
                if (cached) return cached;
                throw e;
            }
        })());
        return;
    }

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
            const cached = await shell();
            if (cached) return cached;
            throw e;
        }
    })());
});
