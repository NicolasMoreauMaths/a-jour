// Change ce numéro quand tu modifies l'appli (pas besoin pour les éditions).
const V = 'ajour-v6';
const BASE = ['./', 'index.html', 'style.css', 'app.js', 'perso.js', 'lib/firebase-app-compat.js', 'lib/firebase-auth-compat.js', 'lib/firebase-firestore-compat.js', 'lib/firebase-messaging-compat.js', 'icon-192.png', 'manifest.webmanifest', 'fonts/titre.woff2', 'fonts/texte.woff2', 'fonts/titre-ext.woff2', 'fonts/texte-ext.woff2', 'icons/icone-192.png', 'icons/logo.svg', ...['soleil', 'nuit', 'eclaircies', 'nuages', 'brouillard', 'averses', 'pluie', 'neige', 'orage'].map(n => `icons/meteo/${n}.svg`)];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ajour-') && n !== V && n !== 'ajour-data').map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/audio/')) return;
  if (u.pathname.includes('/data/')) { // éditions : le réseau d'abord, la copie si on est hors ligne
    e.respondWith((async () => {
      const c = await caches.open('ajour-data');
      try {
        const r = await fetch(e.request, { signal: AbortSignal.timeout(6000) });
        if (r.ok) { await c.put(u.pathname, r.clone()); const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - 34))) await c.delete(x); }
        return r;
      } catch { return (await c.match(u.pathname)) || Response.error(); }
    })());
    return;
  }
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

/* Bugs signalés sur mathenlarge.fr : notification envoyée par le script Google, même appli fermée */
addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch {}
  const n = d.notification || d.data || {};
  for (const c of await clients.matchAll({ type: 'window' })) c.postMessage({ type: 'bug' });
  await registration.showNotification(n.title || 'Nouveau bug signalé', { body: n.body || 'Touche pour le voir.', icon: 'icon-192.png', data: { ajour: true } });
})()));
addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const l = await clients.matchAll({ type: 'window', includeUncontrolled: true }), c = l.find(x => x.url.startsWith(registration.scope));
    if (c) { c.postMessage({ type: 'ouvre-bugs' }); return c.focus(); }
    return clients.openWindow(registration.scope + '#bugs');
  })());
});
