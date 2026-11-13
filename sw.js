/* 하루 3개 · 영어 — 오프라인 캐시. 앱을 고치면 VERSION을 올린다. */
var VERSION = 'eng3-v2';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('eng3-') === 0 && k !== VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  /* 페이지: 인터넷이 되면 새 판을 받아 캐시를 갈고, 안 되면 캐시로 연다 */
  if(req.mode === 'navigate'){
    e.respondWith(fetch(req).then(function(r){
      var copy = r.clone(); caches.open(VERSION).then(function(c){ c.put('./index.html', copy); });
      return r;
    }).catch(function(){ return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){ return hit || fetch(req); }));
});
