/* [BORRADOR IA — EN REVISIÓN] · Prototipo R0. Trabajador de servicio de la v2.
   Convivencia con la v1 en el mismo origen: solo toca cachés que empiezan por «crv2-». */
var VERSION = "r0-2";
var CACHE = "crv2-r0-app-" + VERSION;
var SHELL = ["./", "index.html", "config.js", "manifest.webmanifest"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf("crv2-r0-app-") === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // prototipo: primero la red y, sin red, lo guardado
  e.respondWith(fetch(req).then(function(r){
    if (r.ok){ var copia = r.clone(); caches.open(CACHE).then(function(c){ c.put(req, copia); }); }
    return r;
  }).catch(function(){ return caches.match(req).then(function(r){ return r || caches.match("index.html"); }); }));
});
