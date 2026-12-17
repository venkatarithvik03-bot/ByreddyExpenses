// BYREDDY Expenses – offline cache. Bump VERSION when you upload a new index.html.
const VERSION = "byreddy-v43b";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: "reload" })).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Network first (so updates arrive when online), cache fallback when offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    // always check GitHub for a newer copy (GitHub lets phones reuse old files for 10 minutes otherwise)
    fetch(e.request, /\/ocr\//.test(e.request.url) ? undefined : { cache: "no-cache" }).then(r => {
        if (r && r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }
        // site missing or server error: keep using the saved copy
        return caches.match(e.request).then(c => c || (e.request.mode === "navigate" ? caches.match("index.html") : null)).then(c => c || r);
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
