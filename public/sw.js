// Nissi OS Service Worker — Network-First app shell + auto-busting cache
const CACHE_VERSION = "nissi-os-20261214185203";
const SW_CONFIG = {
  skipWaiting: true,
  clientsClaim: true,
};

self.addEventListener("install", (event) => {
  // Activate immediately on first install; for updates with an active controller,
  // allow the in-app PWAUpdater toast to trigger SKIP_WAITING (or skipWaiting when idle).
  if (SW_CONFIG.skipWaiting && !self.registration.active) {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      );
      if (SW_CONFIG.clientsClaim) {
        await self.clients.claim();
      }
    })()
  );
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/videos/") ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|css|js|mp4)$/i.test(pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never serve cached sw.js or manifest.json
  if (url.pathname === "/sw.js" || url.pathname === "/manifest.json") {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  const isNavigation =
    request.mode === "navigate" ||
    (request.headers.get("accept") || "").includes("text/html");

  // Network-First for all HTML pages and app routes (never serve stale app shells when online)
  if (isNavigation || !isStaticAsset(url.pathname)) {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request, { cache: "no-store" });
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(CACHE_VERSION);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (isNavigation) {
            const fallback = await caches.match("/");
            if (fallback) return fallback;
          }
          return new Response("Offline", { status: 503, statusText: "Offline" });
        }
      })()
    );
    return;
  }

  // Network-First with cache fallback for static assets
  event.respondWith(
    (async () => {
      try {
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      } catch {
        const cached = await caches.match(request);
        return cached || new Response("", { status: 504 });
      }
    })()
  );
});
