/* [BORRADOR IA — EN REVISIÓN] · R3. Trabajador de servicio: guarda la app entera (módulos y librerías)
   para arrancar sin red. Solo toca cachés «crv2-r3-app-…». */
const VERSION = "r3-2";
const CACHE = "crv2-r3-app-" + VERSION;
// Al instalar, solo el núcleo. Las librerías pesadas se guardan la primera vez que se usan:
// así el móvil nunca descarga three.js ni el lector IFC.
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest",
  "src/main.js", "src/fechas.js", "src/libs.js", "src/lamina.js", "src/modelo.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("crv2-r3-app-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // la versión de la app va en el nombre de la caché: primero lo guardado, y si falta, la red
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
    return r;
  })));
});
