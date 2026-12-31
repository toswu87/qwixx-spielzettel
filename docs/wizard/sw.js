// VERSION setzt tools/version.js aus dem Inhalt der Dateien. Neue Version = neuer Zwischenspeicher.
// Der Name beginnt mit „wizard-“, damit sich diese App und der Qwixx-Spielzettel nicht gegenseitig löschen.
const VERSION = 'fece0c84c733';
const CACHE = 'wizard-' + VERSION;
const DATEIEN = ['./', 'index.html', 'regeln.js', 'anleitung.js', 'app.js', 'pwa.js', 'manifest.webmanifest', 'fonts/alegreya-sans-latin-400-normal.woff2', 'fonts/alegreya-sans-latin-500-normal.woff2', 'fonts/alegreya-sans-latin-700-normal.woff2', 'fonts/alegreya-sans-latin-800-normal.woff2', 'fonts/grenze-gotisch-latin-800-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('wizard-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
