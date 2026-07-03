/* SwarmOS Dashboard service worker — Web Push */
/* eslint-disable no-restricted-globals */

self.addEventListener('push', (event) => {
  let payload = {
    title: 'SwarmOS',
    body: 'New system event',
    url: '/',
    type: 'general',
    actions: [],
  };

  try {
    if (event.data) {
      payload = { ...payload, ...event.data.json() };
    }
  } catch {
    payload.body = event.data?.text() ?? payload.body;
  }

  const actions =
    payload.type === 'buyer_approval'
      ? [
          { action: 'view', title: 'View' },
          { action: 'dismiss', title: 'Dismiss' },
        ]
      : [{ action: 'view', title: 'View' }];

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/vite.svg',
      badge: '/vite.svg',
      tag: payload.type,
      data: { url: payload.url, type: payload.type },
      actions,
      vibrate: [120, 60, 120],
      requireInteraction: payload.type === 'buyer_approval',
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetUrl = event.notification.data?.url ?? '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
