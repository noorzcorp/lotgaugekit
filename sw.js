const prefix = "lotgaugekit-" + self.registration.scope + "-",
  cacheName = prefix + "sqc-01";
const urls = ["./", "index.html", "inspection.html", "control.html", "statistics.css", "statistics.js", "style.css", "app.js", "core.js",
  "practice.html", "practice-ms.html", "cedar.html", "practice.css", "practice.js"].map(
  (x) => new URL(x, self.registration.scope).href,
);
self.addEventListener("install", (e) =>
  // A fresh cache name alone does not bypass still-fresh HTTP responses.
  e.waitUntil(caches.open(cacheName).then((c) =>
    c.addAll(urls.map(url => new Request(url, { cache: "reload" }))))),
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
