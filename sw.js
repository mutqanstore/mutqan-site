/* متقن — service worker
   الهدف: فتح سريع ومن غير نت، مع تحديث بيوصل فوراً (شبكة أولاً للصفحات).
   مش بيعترض أي طلب POST (فورم Formspree) ولا أي طلب على دومين تاني. */
var VERSION = 'mutqan-v31';
var CORE = ['./', './store/', './logo-mark.png', './favicon-192.png', './favicon-512.png', './apple-touch-icon.png', './manifest.json'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      .then(function (cache) { return cache.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;                      // الفورم POST — متلمسوش
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;        // خطوط جوجل / formspree / واتساب — برة نطاقنا

  var isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1;

  if (isHTML) {
    // شبكة أولاً: أي تحديث في الموقع بيظهر على طول، والكاش للطوارئ بس
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(function (res) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (hit) { return hit || caches.match('./'); });
        })
    );
    return;
  }

  // الصور والأصول: الكاش أسرع، والتحديث في الخلفية
  event.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
