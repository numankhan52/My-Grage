const CACHE = "my-garage-v4.0.1";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icons.js",
  "./premium.css",
  "./home.js",
  "./mazda-cx9.png",
  "./garage.js",
  "./service.js",
  "./fuel.js",
  "./care.js",
  "./expenses.js",
  "./purchases.js",
  "./photos.js",
  "./settings.js"
];

/* INSTALL APPLICATION CACHE */

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache =>
        cache.addAll(
          FILES.map(file =>
            new Request(file, { cache: "reload" })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

/* REMOVE OLD PRODUCTION CACHES */

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key =>
          key.startsWith("my-garage-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

/* NETWORK FIRST WITH OFFLINE FALLBACK */

self.addEventListener("fetch", event => {

  const url = new URL(event.request.url);

  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.href.startsWith(self.registration.scope)
  ) return;

  event.respondWith(
    (async () => {

      const cache = await caches.open(CACHE);

      try {

        const response = await fetch(event.request);

        if (response.ok) {
          try {
            await cache.put(
              event.request,
              response.clone()
            );
          } catch (error) {
            console.warn("Cache update failed", error);
          }
        }

        return response;

      } catch (error) {

        const cached = await cache.match(
          event.request
        );

        if (cached) return cached;

        if (event.request.mode === "navigate") {

          const fallback = await cache.match(
            "./index.html"
          );

          if (fallback) return fallback;
        }

        return Response.error();
      }

    })()
  );
});

// End of sw.js
