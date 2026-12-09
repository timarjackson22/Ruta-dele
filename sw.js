const CACHE = "ruta-dele-v389";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"].concat(["verbdata/verbs-d-0.json", "verbdata/verbs-d-1.json", "verbdata/verbs-d-10.json", "verbdata/verbs-d-11.json", "verbdata/verbs-d-12.json", "verbdata/verbs-d-13.json", "verbdata/verbs-d-14.json", "verbdata/verbs-d-15.json", "verbdata/verbs-d-16.json", "verbdata/verbs-d-2.json", "verbdata/verbs-d-3.json", "verbdata/verbs-d-4.json", "verbdata/verbs-d-5.json", "verbdata/verbs-d-6.json", "verbdata/verbs-d-7.json", "verbdata/verbs-d-8.json", "verbdata/verbs-d-9.json", "verbdata/verbs-index.json"].concat(["gramdata/adjetivos.json", "gramdata/nspell.min.js", "gramdata/es.aff", "gramdata/es.dic", "gramdata/adverbios.json", "gramdata/articulos.json", "gramdata/conectores.json", "gramdata/conjunciones.json", "gramdata/determinantes.json", "gramdata/interjecciones.json", "gramdata/numerales.json", "gramdata/preposiciones.json", "gramdata/pronombres.json", "gramdata/reflexivos.json", "gramdata/sustantivos.json", "examdata/a1.json", "examdata/a2.json", "examdata/b1.json", "examdata/b2.json", "examdata/c1.json", "examdata/c2.json"]));

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("ruta-dele-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Google Fonts: serve from cache, refresh in the background
  // Fonts and the on-device AI engine code (the AI model itself is cached by the engine): cache, refresh in the background
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com" || url.hostname === "cdn.jsdelivr.net") {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => {
      const net = fetch(req).then((res) => { c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith("/version.json")) return; // always from the network
  if (url.pathname.endsWith("/sw.js")) return; // Settings reads the release number from here: never a cached copy
  // Pages: the app is one 6 MB page (1.9 MB compressed). Opening the app answers from the cache at once and downloads nothing;
  // the page's update check (version.json, a few bytes) reloads with ?v=<build> when there is a new version, and only that
  // address goes to the network (and refreshes the cache). Saves ~1.9 MB of data and hosting bandwidth on every launch.
  if (req.mode === "navigate") {
    const fresh = url.searchParams.has("v");
    const net = () => fetch(req, { cache: "no-store" }).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("index.html", copy)); } return res; });
    e.respondWith(fresh ? net().catch(() => caches.match("index.html")) : caches.match("index.html").then((hit) => hit || net()));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })));
});
