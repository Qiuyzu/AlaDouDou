# PWA · local implementation

## Implemented

Manifest ID/scope/start URL are `/`; standalone display, English lang, cream theme/background and local opaque 192/512 icons. Apple touch icon is 180px; HTML includes mobile-web-app metadata and viewport-fit=cover. Icons use a deterministic code-native pixel A monogram in existing terracotta/cream colours; `npm run icons:build` recreates them without downloading/generating new mascot artwork.

`src/pwa/usePwa.ts` registers `/sw.js` only in production secure contexts. `src/components/PwaGuide.tsx` explains Safari installation, device-local storage, partial offline coverage and updates. Dev never installs a worker. Registration/cache failures leave online browsing available. Connectivity text reflects navigator.onLine, which is a connection hint, not an origin health probe.

Build: data:build → Vite → scripts/build-pwa.mjs. The final step inventories actual output, computes a version from the worker template and every allowed static asset, then emits dist/sw.js. No external dependency, account, telemetry, push permission or backend is added. Root hosting is assumed; a subpath deployment requires explicitly adapting all existing asset paths/scope.

## Cache and update contract

| Resource | Strategy |
| --- | --- |
| HTML, JS/CSS, manifest, install icons, mascot | Atomic shell install; shell HTML stays paired with its hashed build |
| Baseline map / landmark atlases | Cache on request within the current release |
| Geography manifest | Network first, last cached response on failure |
| Content-hashed geography chunks | Cache first; shared region cache capped at 24 entries including manifest |
| External links, non-GET, unknown paths, private APIs | Not intercepted or cached |

Install failure deletes the incomplete shell cache. Quota/cache failure must not break successful online fetches. Activation removes only this app's old caches. No `skipWaiting` or automatic page reload: a new release waits for old controlled tabs to close. UI exposes an update-ready message. Concurrent old pages therefore retain their matching lazy chunks until the normal lifecycle permits activation. See [MDN lifecycle guidance](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers).

The first page can load its map before a new worker gains control. Reopen online after the interface is saved, explore required areas, and verify offline before relying on it. Resource eviction/private browsing/limited storage can remove offline availability. Cached resources are not a durable IndexedDB guide download. Map retry/baseline fallback remain available; unvisited geography and Amap/Baidu need connectivity. No guest localStorage data enters Cache Storage; no schema or account migration is implied.

## iPhone acceptance

Use Safari → Share → Add to Home Screen; keep Open as Web App on when available. [Apple instructions](https://support.apple.com/guide/iphone/iphea86e5236/ios). This is a web app installation, not an App Store submission. Home Screen storage may be separate from browser storage; do not promise existing browser favourites appear automatically.

A phone's localhost is the phone itself. LAN HTTP is not a secure origin for full Service Worker testing. HTTPS device testing is a release gate, not permission to deploy or purchase a tunnel/domain. Verify actual icon/name, standalone launch, portrait/landscape safe areas, close/reopen persistence, offline bootstrap after visiting, cache eviction and a two-build update on real Safari. No real-device install or mainland network claim is made by localhost desktop checks.

## Local validation

`npm test` exercises shell install/rollback, offline navigation, requested-resource caching, external/private exclusion, region bounds, manifest fallback, cache-denied online behavior and ownership-limited cache cleanup using the actual worker template in a Node VM. Catalogue tests verify district marker subsets without changing saved/trip arrays. `npm run build` produces the real inventory/worker.

Browser production preview verified the interface-saved status, district marker/list IDs, round centre/+/- buttons, 390px no-overflow layout and normal reload. After stopping the preview server, the already-controlled page reloaded from cached HTML/JS/CSS/baseline/art and still supported district filtering. This simulates an unavailable origin; it does not set device airplane mode or test Safari installation/update on iPhone.
