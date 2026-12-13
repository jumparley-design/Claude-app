// Service worker: recibe las notificaciones push de la barbería y abre la agenda al tocarlas.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'The Brothers hub barber';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '', tag: d.tag, renotify: !!d.tag,
    icon: 'img/icon-192.png', badge: 'img/icon-192.png',
    vibrate: [250, 120, 250, 120, 450], data: { url: d.url || '/#panel' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/#panel', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.navigate ? c.navigate(url).catch(() => {}) : 0; return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
