// Offline support: serve from cache, refresh the cache in the background.
// VERSION and CORE are rewritten by web/scripts/finish.mjs on every build.
const VERSION = "pl-log-9fe5e28385";
const CORE = ["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","assets/cutText-Cqi2y0Bo.js","assets/index-CksWuIlo.js","assets/index-DZ0NXezx.css","assets/MenuBottomSheet-B9V8cZUQ.js","assets/MenuBottomSheetActionList-DrY6mIDs.js","assets/ProgressBarMarkTooltip-C2oazPzN.js","assets/SelectorBottomSheetFrame-D9oxs1J1.js","assets/SwipeActionsLayer-DBkYdEHl.js"];
// Only the app's own files are cached (fonts ship with the app); online food searches always go to the network.
const CACHEABLE = url => url.origin === self.location.origin;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !CACHEABLE(url)) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    // no-cache: revalidate with the server so a phone never keeps a 10-minute-old file
    const net = fetch(url.origin === self.location.origin ? new Request(e.request.url, { cache: "no-cache" }) : e.request).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
