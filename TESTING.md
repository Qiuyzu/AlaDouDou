# Testing

## Phase 1 observed evidence

Audit environment: macOS, Node 24.8.0, npm 11.6.0. `npm ci --cache .audit-npm-cache --no-audit --no-fund` installed the existing lockfile (71 packages). Dependency vulnerability scanning was not run. No package/lockfile changes were needed.

- `npm test`: PASS; this is `tsc --noEmit`, not a unit test suite.
- `npm run build`: PASS; Vite 6.4.6, 31 transformed modules, 2.42 s observed build. JS 5,513.90 kB (gzip 1,387.73 kB); CSS 5.88 kB; index 0.46 kB. Large chunk warning remains.
- Local Vite app served at http://127.0.0.1:5173. In-app browser loaded the map and original artwork.
- Browser journeys PASS: 外滩 search returns The Bund; detail opens; art toggle changes state; municipality/centre controls respond; save survives reload; English Yu Garden search; add Bund to day 1 and Yu Garden to newly created day 2; day 2 selection after reload shows Yu Garden.
- Desktop 1366x800 sidebar and 320x640 mobile sheet/navigation inspected through rendered accessibility state. A rendered municipality screenshot visually confirmed palette, geography, sprite art and desktop composition. This is limited spot checking, not a visual regression suite.
- Captured browser error/warning log query was empty during the initial search/save journey. It does not establish zero errors on all paths.

The existing smoke.py was read but NOT executed: Python Playwright is not installed. No new browser package was installed. One desktop click immediately after changing the viewport failed to change tabs on the first attempt; a fresh state inspection and second click succeeded. Retest resize/hit-target timing before classifying as an application defect.

## Repeat existing smoke test

With Python Playwright and a compatible Chromium already installed:

```sh
python3 smoke.py http://127.0.0.1:5173
```

Optionally set CHROME to a local executable. The existing script checks 390x844, 1366x800 and 320x640, art toggle, Chinese/English search, persistence and separate days; uses CDP touch for pinch on mobile; writes screenshots to /tmp. It is Chromium-only, fixed-delay based, and tests canvas change via a JPEG suffix rather than geographical correctness. Its existing screenshot destination is unchanged; no audit screenshots were written there.

## Required regression matrix

| Area | Required checks still open |
| --- | --- |
| Camera | Wheel pointer anchor, mouse/touch drag, pinch, min/max zoom, resize mid-animation, cluster expansion, reduced motion |
| Trips | Reorder first/middle/last; remove; duplicate prevention; multiple days; reload; invalid/unknown IDs |
| Storage | Denial/quota, corrupt JSON and valid wrong shape, migration rollback, cross-tab edits |
| Layout | 390x844, 760/761 boundary, landscape, iOS Safari/Android Chrome, safe area, keyboard opening |
| Accessibility | Keyboard-only flows, screen reader, contrast, focus retention, status messages, target sizes |
| Offline (future) | Cold visit offline, warm reload, explicit download, failed updates, cache eviction, version migration |
| RLS/sync (future) | anon/two-user CRUD, parent reassignment, expired session, concurrent reorder, retry/delete conflicts, sign-out isolation |
| Navigation | Amap/Baidu correct place and fallback on real iOS/Android; field accuracy |
| Networks | Mainland carriers without VPN; overseas control; auth/email and assets tested independently |

Add focused tests for actual failure boundaries, not snapshots of implementation details. Suggested performance acceptance targets, pending measurement and user review: p95 gesture frame <=33 ms on a named representative mobile device and first usable map <=5 s on a defined throttled connection. These are provisional budgets, not measured V4 results or proven promises. Record device, network, CPU throttle, dataset, warm/cold state and p50/p95 over repeated trials before adopting a target.
