const CACHE_NAME = "lifeverse-pwa-fd9ab0551ecb";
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
  "./assets/app-PZEVPFPF.js",
  "./assets/styles-IPP66KQX.css"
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

  // Network-First for HTML navigations so iPhone/iPad & Desktop always load the latest version when online,
  // while falling back instantly to the precached shell when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const fresh = await fetch(request, { cache: "no-cache" });
          if (fresh && fresh.ok && fresh.type === "basic") {
            cache.put(new URL("./index.html", self.location.href), fresh.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          const fallback = (await cache.match(request))
            || (await cache.match(new URL("./index.html", self.location.href)))
            || (await cache.match(new URL("./", self.location.href)));
          return fallback || Response.error();
        }
      })
    );
    return;
  }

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
        return Response.error();
      }
    })
  );
});
