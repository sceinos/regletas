/* Primero la red (para recibir mejoras); si no hay conexión, la copia guardada. */
var C = 'regletas-3', F = ['./', 'index.html', 'app.js', 'criaturas.js', 'voz/lista.js', 'style.css', 'icon.png'];
self.window = self; importScripts('voz/lista.js');   // las frases grabadas, para que hable sin conexión
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(F).then(function () {
    return Promise.all(Object.keys(VOZ).map(function (k) { return c.add('voz/' + k + '.m4a')['catch'](function () {}); }));
  }); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.map(function (n) { if (n !== C && n.indexOf('regletas-') === 0) return caches['delete'](n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || e.request.url.indexOf(self.registration.scope) !== 0) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var k = r.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); }
    return r;
  })['catch'](function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
