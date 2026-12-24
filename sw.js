const prefix = "lotgaugekit-" + self.registration.scope + "-",
  cacheName = prefix + "preview2";
const urls = ["./", "index.html", "style.css", "app.js", "core.js"].map(
  (x) => new URL(x, self.registration.scope).href,
);
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(urls))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== cacheName) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET" && urls.includes(e.request.url))
    e.respondWith(
      caches
        .open(cacheName)
        .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
    );
});
