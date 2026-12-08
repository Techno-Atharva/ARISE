const CACHE_NAME = 'arise-os-v2.2-cache';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './logo.jpg',
  './yo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      for (const asset of PRECACHE_ASSETS) {
        try {
          await cache.add(asset);
        } catch (err) {
          // Skip missing optional assets so installation does not abort
        }
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.protocol === 'chrome-extension:') return;
  if (url.pathname.includes('/realtime/v1/') || url.pathname.includes('/rest/v1/')) return;

  // HTML navigation: Network-First with offline fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResp = await fetch(req);
          if (networkResp && networkResp.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(req, networkResp.clone());
          }
          return networkResp;
        } catch (err) {
          return (
            (await caches.match(req)) ||
            (await caches.match('./index.html')) ||
            (await caches.match('./'))
          );
        }
      })()
    );
    return;
  }

  // Static assets: Cache-First with background revalidation
  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      const fetchPromise = fetch(req)
        .then(async (networkResp) => {
          if (networkResp && networkResp.status === 200 && networkResp.type !== 'opaque') {
            const cache = await caches.open(CACHE_NAME);
            cache.put(req, networkResp.clone());
          }
          return networkResp;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(fetchPromise);
        return cached;
      }

      const fresh = await fetchPromise;
      return fresh || new Response('Offline', { status: 503, statusText: 'Offline' });
    })()
  );
});

// Background Push Notification Handler (fires even when app/tab is closed)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'ARISE OS Alert',
    body: 'New activity in ARISE OS.',
    icon: './logo.jpg',
    badge: './logo.jpg',
    tag: 'arise-push-' + Date.now(),
    url: './index.html'
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch (e) {
      const txt = event.data.text();
      if (txt) payload.body = txt;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon || './logo.jpg',
      badge: payload.badge || './logo.jpg',
      tag: payload.tag || 'arise-alert',
      vibrate: [180, 90, 180],
      renotify: true,
      requireInteraction: !!payload.requireInteraction,
      data: { url: payload.url || './index.html' }
    })
  );
});

// Notification from open/backgrounded tab via postMessage
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const p = event.data.payload || {};
    event.waitUntil(
      self.registration.showNotification(p.title || 'ARISE OS', {
        body: p.body || '',
        icon: p.icon || './logo.jpg',
        badge: p.badge || './logo.jpg',
        tag: p.tag || ('arise-' + Date.now()),
        vibrate: [180, 90, 180],
        renotify: true,
        data: { url: p.url || './index.html' }
      })
    );
  }
});

// Open/Focus ARISE OS when user clicks a notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './index.html';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
