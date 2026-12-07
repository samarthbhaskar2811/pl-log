// Offline support: serve from cache, refresh the cache in the background.
// Bump VERSION when you change the app so phones pick up the new files.
const VERSION = "pl-log-v4";
const CORE = ["./", "index.html", "diet.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
// Only the app's own files and Google Fonts are cached; online food searches always go to the network.
const CACHEABLE = url => url.origin === self.location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !CACHEABLE(new URL(e.request.url))) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(res => {
      // fonts come back opaque from Google; still cacheable
      if (res.ok || res.type === "opaque") cache.put(e.request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
