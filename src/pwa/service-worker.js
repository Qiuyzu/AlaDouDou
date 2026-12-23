/* Build injects a release-specific asset inventory; no remote or private API caching. */
const CONFIG = __PWA_CONFIG__;
const PREFIX = "aladoudou-pwa-", SHELL = PREFIX + CONFIG.version + "-shell", REGIONS = PREFIX + CONFIG.version + "-regions";
const INVENTORY = new Set(CONFIG.inventory), MAX_REGIONS = 24;
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    try {
      for (const url of CONFIG.precache) {
        const response = await fetch(new Request(url, { cache: "reload" }));
        if (!response.ok || response.redirected) throw new Error("Shell asset unavailable: " + url);
        await cache.put(url, response);
      }
    } catch (error) { await caches.delete(SHELL); throw error; }
    // Updates wait for all old tabs to close; never reload a traveller's open plan.
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Activation occurs after previous controlled tabs close; safe to retire old releases.
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== SHELL && key !== REGIONS) await caches.delete(key);
    await self.clients.claim();
  })());
});
function valid(response) { return response && response.ok && !response.redirected && response.type !== "opaque"; }
async function remember(cache, request, response) {
  if (valid(response)) { try { await cache.put(request, response.clone()); } catch { /* Quota/eviction must not break online browsing. */ } }
  return response;
}
let regionWrites = Promise.resolve();
function rememberRegion(request, response) {
  regionWrites = regionWrites.catch(() => {}).then(async () => {
    const cache = await caches.open(REGIONS);
    await remember(cache, request, response);
    const keys = await cache.keys();
    for (const key of keys.slice(0, Math.max(0, keys.length - MAX_REGIONS))) await cache.delete(key);
  });
  return regionWrites;
}
self.addEventListener("fetch", event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    if (url.pathname !== "/" && url.pathname !== "/index.html") return;
    // Pair shell HTML with its own hashed release; updates install in a waiting worker.
    event.respondWith((async () => {
      try { const hit = await (await caches.open(SHELL)).match("/index.html"); if (hit) return hit; } catch {}
      return fetch(request);
    })());
    return;
  }
  if (url.search) return;
  if (INVENTORY.has(url.pathname)) {
    event.respondWith((async () => {
      let cache;
      try { cache = await caches.open(SHELL); const hit = await cache.match(request); if (hit) return hit; } catch { return fetch(request); }
      return remember(cache, request, await fetch(request));
    })());
    return;
  }
  const manifest = url.pathname === "/data/geography/manifest.json";
  const region = /^\/data\/geography\/(?:buildings|water)-[a-z0-9_-]+\.json$/i.test(url.pathname);
  if (manifest || region) event.respondWith((async () => {
    let cache, hit;
    try { cache = await caches.open(REGIONS); hit = await cache.match(request); } catch { return fetch(request); }
    if (region && hit) return hit;
    try {
      const response = await fetch(request);
      if (valid(response)) event.waitUntil(rememberRegion(request, response.clone()));
      if (!response.ok && hit) return hit;
      return response;
    } catch (error) { if (hit) return hit; throw error; }
  })());
});
