// Keeps Garage Wolf working with no signal: files are saved on the phone after the first visit.
const CACHE = "garage-pocket-1.0.6";
const FILES = ["./", "index.html", "garage.js", "rig.js", "rig-extra.json", "config.js", "ed25519.js", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => { if (e.request.method !== "GET") return;
  if (e.request.url.includes("rig-extra.json")) { // new truck codes: fresh when online, saved for offline
    e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open("gw-bulletins").then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))); return; }
  if (e.request.url.includes("/bulletins/")) { // your carmaker's bulletin file: fresh when online, saved for offline
    e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open("gw-bulletins").then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match("index.html")))); });
