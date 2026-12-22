const CACHE_NAME = 'porshmens-pwa-v2';
const SHELL_ASSETS = [
  '/manifest.webmanifest',
  '/admin-manifest.webmanifest',
  '/icons/store-icon-192.png',
  '/icons/store-icon-512.png',
  '/icons/admin-icon-192.png',
  '/icons/admin-icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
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

// Background Web Push handler — delivers lock-screen & desktop alerts even when the app is closed!
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Porshmens Studio',
    body: 'You have a new store update.',
    icon: '/icons/admin-icon-192.png',
    badge: '/icons/admin-icon-192.png',
    url: '/admin',
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    }
  } catch {
    if (event.data) payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon || '/icons/admin-icon-192.png',
      badge: payload.badge || '/icons/admin-icon-192.png',
      vibrate: [140, 70, 140],
      tag: payload.refCode || 'porshmens-admin-alert',
      renotify: true,
      data: { url: payload.url || '/admin' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/admin';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes('/admin') && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

// Network-first for HTML, Supabase API, Paystack & dynamic data; cache fallback for static icons/assets
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  if (url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
            return res;
          })
      )
    );
  }
});
