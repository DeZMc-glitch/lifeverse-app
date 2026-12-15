const CACHE_NAME = "lifeverse-pwa-68f9c99e4d6c";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./preview.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./assets/NotoSansThai-EUZ36UUT.ttf",
  "./assets/advisory-BPWT6ZH5.css",
  "./assets/app-JBCGUI4Q.js",
  "./assets/styles-ZX47PCWH.css"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic") {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        if (request.mode === "navigate") {
          const fallback = (await cache.match(new URL("./index.html", self.location.href)))
            || (await cache.match(new URL("./", self.location.href)));
          if (fallback) return fallback;
        }
        return Response.error();
      }
    })
  );
});
