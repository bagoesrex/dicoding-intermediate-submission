const CACHE_NAME = 'story-app-v2';
const CACHE_API = 'story-app-api-v2';

const APP_SHELL = [
  '/',
  '/favicon.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(APP_SHELL.map((url) => cache.add(url))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const allowed = [CACHE_NAME, CACHE_API];
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !allowed.includes(k)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  if (!url.protocol.startsWith('http')) return;

  if (url.hostname === 'story-api.dicoding.dev' && url.pathname.startsWith('/v1/stories')) {
    event.respondWith(networkFirstApi(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match('/').then((r) => r || new Response('Offline', { status: 503 })),
      ),
    );
    return;
  }

  if (
    url.pathname.match(/\.(css|js|mjs)$/) ||
    url.pathname.startsWith('/assets/')
  ) {
    event.respondWith(networkFirstStatic(request));
    return;
  }

  if (url.pathname.match(/\.(png|jpg|jpeg|webp|svg|gif|ico)$/)) {
    event.respondWith(cacheFirstStatic(request));
    return;
  }

  event.respondWith(networkFirstStatic(request));
});

async function networkFirstApi(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_API);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(
      JSON.stringify({ error: true, message: 'Anda sedang offline. Menampilkan data cache.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  }
}

async function networkFirstStatic(request) {
  try {
    const response = await fetch(request);
    if (response.ok || response.status === 0) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response('Offline – resource not available', { status: 503 });
  }
}

async function cacheFirstStatic(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('Offline – resource not cached', { status: 503 });
  }
}

self.addEventListener('push', (event) => {
  let title = 'Story Baru! 🗺️';
  let body  = 'Ada cerita baru yang menunggu Anda.';
  let icon  = '/icons/icon-192x192.png';
  let image = null;
  let storyId = null;
  let url   = null;

  if (event.data) {
    try {
      const data = event.data.json();
      console.log('[SW] Push data received:', data);

      title   = data.title   || data.name        || title;
      body    = data.body    || data.description  || data.message || body;
      icon    = data.icon    || data.photoUrl     || icon;
      image   = data.image   || data.photoUrl     || null;
      storyId = data.storyId || data.id           || null;
      url     = data.url     || null;
    } catch {
      body = event.data.text();
      console.log('[SW] Push plain text received:', body);
    }
  }
  
  const options = {
    body,
    icon,
    badge: '/icons/icon-192x192.png',
    ...(image && { image }),
    vibrate: [200, 100, 200, 100, 200],
    data: { storyId, url },
    tag: `story-${storyId || Date.now()}`,
    renotify: true,
    actions: storyId
      ? [
          { action: 'open', title: '📖 Lihat Cerita' },
          { action: 'close', title: '✖ Tutup' },
        ]
      : [{ action: 'open', title: '📖 Buka App' }],
  };

  console.log('[SW] Showing notification:', { title, options });
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'close') return;

  const { storyId, url } = event.notification.data || {};
  const targetUrl = url
    || (storyId ? `${self.location.origin}/#/story/${storyId}` : `${self.location.origin}/`);

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-pending-stories') {
    event.waitUntil(notifyClientsSync());
  }
});

async function notifyClientsSync() {
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  clients.forEach((c) => c.postMessage({ type: 'SYNC_PENDING_STORIES' }));
}
