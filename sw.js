// Joolry Daily — Service Worker v19 (speed + reliable background SWR)
// App shell: stale-while-revalidate (instant open, refreshes in background).
// /api/* and script.google.com: never cached. BUMP `CACHE` ON EVERY DEPLOY.
const CACHE = 'joolry-v37-20261216c';
const SHELL = [
  './',
  './index.html',
  './app.js',
  './appconfig.js',
  './app.css',
  './core.js',
  './manifest.json'
];
const CDN_HOSTS = new Set([
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

function normalizeCacheRequest(req) {
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    return new Request(url.origin + url.pathname, { method: 'GET' });
  }
  return req;
}

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(
        SHELL.map(function (url) {
          return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
        })
      );
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE; })
          .map(function (key) { return caches.delete(key); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function staleWhileRevalidate(event, targetReq, isNavigation) {
  const cacheKeyReq = normalizeCacheRequest(targetReq);

  return caches.open(CACHE).then(function (cache) {
    return cache.match(cacheKeyReq, { ignoreSearch: true }).then(function (cachedRes) {
      const fetchPromise = fetch(targetReq)
        .then(function (networkRes) {
          if (networkRes && (networkRes.status === 200 || networkRes.type === 'opaque')) {
            cache.put(cacheKeyReq, networkRes.clone()).catch(function () {});
          }
          return networkRes;
        })
        .catch(function () {
          if (cachedRes) return cachedRes;
          if (isNavigation) {
            return cache.match('./index.html').then(function (fallbackHtml) {
              return fallbackHtml || new Response('Offline — please reconnect.', {
                status: 503,
                headers: { 'Content-Type': 'text/plain; charset=utf-8' }
              });
            });
          }
          return new Response('', { status: 504, statusText: 'Offline / Network Error' });
        });

      event.waitUntil(fetchPromise);
      return cachedRes || fetchPromise;
    });
  });
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never cache dynamic API or GAS RPC endpoints
  if (url.pathname.indexOf('/api/') === 0 || url.hostname === 'script.google.com') {
    return;
  }

  // Handle favicon cleanly without noisy console errors
  if (url.pathname === '/favicon.ico') {
    event.respondWith(
      caches.match('/favicon.ico').then(function (hit) {
        return hit || fetch(req).catch(function () {
          return new Response('', { status: 204 });
        });
      })
    );
    return;
  }

  // Same-origin app shell & static assets
  if (url.origin === self.location.origin) {
    const isNav = req.mode === 'navigate';
    const targetReq = isNav ? new Request('./index.html') : req;
    event.respondWith(staleWhileRevalidate(event, targetReq, isNav));
    return;
  }

  // Whitelisted CDNs / Google Fonts
  if (CDN_HOSTS.has(url.hostname)) {
    event.respondWith(staleWhileRevalidate(event, req, false));
  }
});
