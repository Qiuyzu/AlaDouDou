import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const origin = "https://guide.test";
const inventory = ["/index.html", "/assets/app.js", "/assets/map-v4-hash.json", "/art/landmarks/land.webp"];
function harness({ offline = false, bad = "", denied = false } = {}) {
  const handlers = {}, stores = new Map(), requests = [];
  const config = { version: "test", inventory, precache: inventory.slice(0, 2) };
  const key = request => new URL(typeof request === "string" ? request : request.url, origin).href;
  const response = text => new Response(text, { headers: { "Content-Type": "text/plain" } });
  const cache = name => {
    if (denied) throw new Error("Cache unavailable");
    if (!stores.has(name)) stores.set(name, new Map());
    const entries = stores.get(name);
    return { match: async request => entries.get(key(request))?.clone(), put: async (request, value) => { entries.set(key(request), value.clone()); },
      keys: async () => [...entries.keys()].map(url => new Request(url)), delete: async request => entries.delete(key(request)) };
  };
  const context = { URL, Set, Promise, Request: class extends Request { constructor(url, init) { super(typeof url === "string" ? new URL(url, origin) : url, init); } },
    caches: { open: async name => cache(name), keys: async () => [...stores.keys()], delete: async name => stores.delete(name) },
    fetch: async request => { const url = key(request); requests.push(url); if (offline) throw new Error("offline"); return url.endsWith(bad) && bad ? new Response("missing", { status: 404 }) : response(url); },
    self: { location: { origin }, clients: { claim: async () => {} }, addEventListener: (name, handler) => { handlers[name] = handler; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL("../../src/pwa/service-worker.js", import.meta.url), "utf8").replace("__PWA_CONFIG__", JSON.stringify(config)), context);
  async function lifecycle(name) { const work = []; handlers[name]({ waitUntil: promise => work.push(promise) }); await Promise.all(work); }
  async function get(path, { mode = "cors", method = "GET" } = {}) {
    let output; const work = [];
    const request = { url: new URL(path, origin).href, mode, method };
    handlers.fetch({ request, respondWith: promise => { output = promise; }, waitUntil: promise => work.push(promise) });
    const result = output ? await output : undefined;
    await Promise.all(work); return result;
  }
  return { lifecycle, get, stores, requests, cache, offline: value => { offline = value; } };
}
test("PWA installs only the shell and reopens its release HTML offline, including query URLs", async () => {
  const h = harness(); await h.lifecycle("install");
  assert.equal(h.requests.length, 2);
  assert(!h.requests.some(x => x.includes("map-v4") || x.includes("landmarks")));
  h.offline(true);
  assert.match(await (await h.get("/?source=home", { mode: "navigate" })).text(), /index.html/);
});
test("failed shell installation rolls back its incomplete cache", async () => {
  const h = harness({ bad: "/assets/app.js" });
  await assert.rejects(h.lifecycle("install"), /Shell asset unavailable/);
  assert(!h.stores.has("aladoudou-pwa-test-shell"));
});
test("visited static map resources work offline; non-GET, external and unknown URLs are untouched", async () => {
  const h = harness(); await h.lifecycle("install");
  await h.get("/assets/map-v4-hash.json"); h.offline(true);
  assert.match(await (await h.get("/assets/map-v4-hash.json")).text(), /map-v4/);
  assert.equal(await h.get("https://outside.test/asset"), undefined);
  assert.equal(await h.get("/private-api"), undefined);
  assert.equal(await h.get("/assets/app.js", { method: "POST" }), undefined);
});
test("region cache is bounded, manifest refreshes online and falls back offline", async () => {
  const h = harness();
  for (let i = 0; i < 30; i++) await h.get(`/data/geography/water-test-${i}.json`);
  assert.equal(h.stores.get("aladoudou-pwa-test-regions").size, 24);
  await h.get("/data/geography/manifest.json");
  assert.equal(h.stores.get("aladoudou-pwa-test-regions").size, 24);
  const count = h.requests.length;
  await h.get("/data/geography/manifest.json"); assert.equal(h.requests.length, count + 1);
  h.offline(true);
  assert.match(await (await h.get("/data/geography/manifest.json")).text(), /manifest/);
  assert.match(await (await h.get("/data/geography/water-test-29.json")).text(), /water-test-29/);
});
test("activation retires only this app's old caches; no forced skipWaiting exists", async () => {
  const h = harness(); await h.lifecycle("install");
  h.cache("other-project"); h.cache("aladoudou-pwa-old-shell");
  await h.lifecycle("activate");
  assert(h.stores.has("other-project")); assert(!h.stores.has("aladoudou-pwa-old-shell"));
  const source = fs.readFileSync(new URL("../../src/pwa/service-worker.js", import.meta.url), "utf8");
  assert(!source.includes("self.skipWaiting("));
});
test("denied cache storage still permits online map requests", async () => {
  const h = harness({ denied: true });
  assert.match(await (await h.get("/assets/app.js")).text(), /app.js/);
  assert.match(await (await h.get("/data/geography/manifest.json")).text(), /manifest/);
  assert.match(await (await h.get("/", { mode: "navigate" })).text(), /guide.test/);
});
