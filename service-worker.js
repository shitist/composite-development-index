const CACHE_NAME = "cdi-v1.1-20261209b";
const CJK_FONT_PATH = /\/assets\/fonts\/cdi-(?:sans|serif)-sc-(?:common|extra)\.woff2$/;
const APP_SHELL = [
  "./",
  "./index.html",
  "./classic.html",
  "./css/typography.css",
  "./css/cjk-fonts.css",
  "./css/editorial.css",
  "./css/styles.css?v=20261209",
  "./css/refinement.css?v=20261209",
  "./assets/fonts/inter-variable.woff2",
  "./assets/fonts/cdi-sans-sc-common.woff2",
  "./assets/fonts/cdi-serif-sc-common.woff2",
  "./js/app.js?v=20261209b",
  "./js/edition-switch.js?v=20261209b",
  "./css/rank-history.css?v=20261203",
  "./js/previous-edition.js?v=20261203",
  "./js/regions.js?v=20260923a",
  "./js/compare-picker.js?v=20260923a",
  "./js/country-motion.js?v=20260922b",
  "./js/calculator.js?v=20260921b",
  "./js/data.js?v=20261203b",
  "./js/locale.js?v=20260921c",
  "./js/calculator.js",
  "./js/data.js",
  "./js/regions.js",
  "./js/previous-edition.js",
  "./editorial/js/main.js?v=20261209b",
  "./editorial/js/charts.js",
  "./editorial/js/dataset.js",
  "./editorial/js/format.js",
  "./editorial/js/i18n.js",
  "./editorial/js/labels.js",
  "./editorial/js/motion.js",
  "./editorial/js/stats.js",
  "./editorial/js/views/compare.js",
  "./editorial/js/views/country.js",
  "./editorial/js/views/method.js",
  "./editorial/js/views/parts.js",
  "./editorial/js/views/ranking.js",
  "./data/processed/global-cdi-coverage.json",
  "./data/processed/nonrenewable-resource-rents-2017-2021.json",
  "./manifest.webmanifest",
  "./manifest.en.webmanifest",
  "./assets/cdi-mark.svg",
  "./assets/cdi-192.png",
  "./assets/cdi-512.png",
  "./assets/fonts/ibm-plex-sans-latin-400-normal.woff2",
  "./assets/fonts/ibm-plex-sans-latin-500-normal.woff2",
  "./assets/fonts/ibm-plex-sans-latin-600-normal.woff2",
  "./assets/fonts/ibm-plex-sans-latin-700-normal.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function loadCjkFont(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone()).catch(() => {});
  return response;
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;

  if (CJK_FONT_PATH.test(url.pathname)) {
    event.respondWith(loadCjkFont(event.request));
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => {
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return caches.match(event.request, { ignoreSearch: true })
            .then((page) => page ?? caches.match("./index.html"));
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      }))
  );
});
