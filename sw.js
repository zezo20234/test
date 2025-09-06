// Service worker: /sw.js
self.addEventListener('install', event => { self.skipWaiting(); });
self.addEventListener('activate', event => { self.clients.claim(); });

function parsePushData(event) {
  try {
    if (!event.data) return null;
    return event.data.json ? event.data.json() : JSON.parse(event.data.text());
  } catch (e) {
    try { return { body: event.data.text() }; } catch (e2) { return null; }
  }
}

self.addEventListener('push', event => {
  const payload = parsePushData(event) || {};
  const title = payload.title || 'New message';
  const body = payload.body || (payload.message ? payload.message : 'You have a new message');
  const icon = payload.icon || '/LABUBU3.jpg';
  const badge = payload.badge || '/LABUBU3.jpg';
  const url = payload.url || '/';
  const tag = payload.tag || 'msg-tag';

  const options = {
    body,
    tag,
    icon,
    badge,
    data: { url, payload },
    renotify: payload.renotify || false,
    requireInteraction: payload.requireInteraction || false
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url === url && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
