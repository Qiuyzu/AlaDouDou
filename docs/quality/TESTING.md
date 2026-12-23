# Testing

## PWA and district-marker checkpoint

Current suite: **20 tests pass**, including TypeScript and actual worker-template tests for install rollback, offline shell/visited resources, bounded regions, network-first manifest fallback, ignored external/private/non-GET requests, cache-denied online fallback and app-owned cache retirement. District tests check every district's marker subset without hardcoded record counts or guest mutations.

Production build passed and produced a release-hashed worker. In local preview, the browser reported its interface cache saved. Xuhui/Pudong/Huangpu marker IDs matched the corresponding catalogue/list subset; combining City Walk removed other categories. Centre reset restored All Shanghai. All three map controls are circular 44px buttons, centre above +/−. 390px mobile screenshot showed no horizontal overflow; desktop placement also reviewed. Normal preview console had no warnings/errors. Stopping the preview server and reloading the controlled page still opened the cached map/list and allowed district filtering; uncached region requests may fail while baseline remains.

The temporary preview server was stopped after testing; the existing dev server was preserved. A separate localhost:5174 regression added only its own The Bund save: choosing Xuhui in Saved hid its marker (empty map ID subset), opening The Bund switched scope to Huangpu and restored marker ID 0; the test then removed its own save. Existing user saves/trips were not removed or changed. Actual iPhone Home Screen install, standalone safe-area behavior, true airplane mode, browser eviction, multi-tab two-release updates and mainland access need device/network validation. A server-unavailable desktop check is not a claim that those passed.



## Earlier verification records

These records retain counts, filenames, commands and observations from their respective passes. They are historical evidence, not the current feature checklist. The PWA checkpoint above is the latest code verification; no tests were rerun for this documentation-only cleanup.

## Historical checkpoint: modular refactor (before PWA)

Run `npm test` for TypeScript and Node unit tests in tests/unit (catalogue, guest, geography). Tests cover stable sparse/reordered IDs, registry-driven categories, query/category/district combinations, legacy/malformed guest storage, transport order and deterministic coordinate/holes compilation. They do not lock place/category counts or sorted display order. Add valid content freely; update tests only when a behavior/schema contract changes.

Run `npm run data:check` after source/generator edits and `npm run build` for all application changes. The existing browser script moved to tests/browser/smoke.py; it requires its own Python Playwright environment and is not included in npm test.

Browser regression this pass used the normal dev server on 127.0.0.1:5174: 17 select options (All + 16 districts); Xuhui list scope; City Walk combination; Chongming empty state; City centre reset; Pudong mobile scope, list/details and Hide panel. 320px viewport has no horizontal page overflow; no console errors/warnings observed. Write regression ran on the separate localhost:5174 test origin: added The Bund to favourites and Day 1, selected other districts in Saved/My trip, reloaded and verified preservation, then removed only this run's test save/stop. The normal 127.0.0.1 origin guest contents were not edited by that regression. Production preview and external-device performance were not rerun this pass; older records below describe prior passes, not repeated assertions this pass.

Final results: 13/13 unit tests, TypeScript, production build, data:check and diff whitespace checks passed. Full source/runtime comparison retained 155,530 building polygons (377 holes), 5,549 water polygons (556 holes), and 11,073 waterways including coordinate multiplicity. Baseline map and all three original PNG checksums match. These are snapshot results, not hardcoded catalogue-size test expectations. Final desktop screenshot review confirmed the district selector beside City centre and the accepted map artwork.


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

## Approved WebP integration

The user accepted the q82 comparison. Copied the reviewed bytes to public/guides.webp, public/land.webp and public/town.webp; updated Canvas sprite URLs, React Icon backgrounds and CSS mascot background. Total runtime artwork is 1,179,354 bytes, down from 7,983,912 PNG bytes (85.2%). Original PNGs and geographic data were checked against the original checksum manifest and remain unchanged. Original PNGs remain in public/dist but normal app code references only WebP.

Verification: npm test PASS; npm run build PASS (1.70 s observed, existing large geography chunk warning remains); git diff --check PASS. Local production preview on port 4173 visibly rendered both mascots, landmark/category list sprites and map art. Chinese search opened The Bund detail; Streets only/Show art toggled correctly. Computed background URLs confirmed guides.webp and land.webp. Browser error/warning log query was empty during this check. No new performance/network timing claim and no commit/push. Existing Python smoke suite was not rerun for this limited URL/asset change.

## Riverfront sample verification

Local sample tested at `http://127.0.0.1:5175/?sample=riverfront` (Vite selected 5175 because earlier ports were occupied). TypeScript/build passed on the initial sample; a final check follows visual refinements. In browser: pointer drag visibly moved buildings, river and landmarks together; Zoom in visibly enlarged the same geometry; City centre returned to sample framing; Chinese search opened The Bund details; Streets only/Show art toggled; 1366x850 desktop and 390x844 mobile inspected. Error/warning log query was empty. No real-device pinch, exhaustive geographic alignment, frame-time or mainland-network benchmark was performed.

Map JSON and places records remain byte-identical to baseline. The renderer reuses their coordinates; illustration heights, colours, trees and shore outlines are not survey data. New sample code is opt-in and does not replace V4 geography. No commit/push/deployment. Existing Python smoke suite not run (Python Playwright absent).

## Local file cleanup and regular entry

Following user feedback, the illustration code was moved into existing src/engine.ts. Removed src/riverfront.ts, the separate query-parameter entry/header link/sample caption, .audit-assets experiment files and .audit-npm-cache. The existing localhost homepage now displays the study directly. Previously requested foundation docs and user-approved public/*.webp assets remain. No commit/push. Earlier opt-in observations describe the superseded implementation.

## 33-place artwork regression

Replaced only existing land/town WebP files and edited existing source/docs. Data invariant checks PASS: 33 unique sheet/cell pairs, IDs 0–32 stable, all coordinates match initialization baseline, category memberships unchanged. Both generated atlases are RGBA PNG sources 887x1774 (converted to runtime WebP), with a 3x6 square-cell layout. Original PNGs are retained.

Browser on the ordinary existing localhost:5173 homepage: all 33 list icons had unique computed image/background-position pairs (count=33, unique=33). Food still lists 3 places; China Art Museum detail/map correctly shows its red crown, and Wild Animal Park detail shows its dedicated safari sprite at 390x844. Existing Saved 1 still contains Bund and day 2 still contains Yu Garden. Art toggle, zoom and pointer drag exercised; map restored to City centre. Browser error/warning query empty. Existing Python suite and real-device pinch were not run.

A resize from desktop while a distant POI is already selected can leave its marker under the mobile sheet until the place is selected again; this is a remaining camera/layout issue, not a passed cross-breakpoint selection test. Actual 33-place photographic likeness, entrance coordinate accuracy and low-end device performance are not established by these checks. All records retain a pending likeness review marker. No commit/push/deploy.

## City Walk / Shopping additions

Catalogue invariants PASS: 43 contiguous IDs; 43 unique artwork cells; original 33 IDs/coordinates preserved; decoration slots 33–35 untouched; 5 City Walk and 5 Shopping records. Typecheck and build PASS. Browser verified both five-item category lists, Chinese Wukang Mansion search/details with the new sprite, and six mobile chips with horizontal overflow (372 px container / 416 px content at 390 px viewport). Captured browser error/warning logs empty. Search remains scoped by the selected category; select All before searching across categories. One new project asset only: public/citylife.webp, 805,568 bytes; no new source module/dependency. No commit/push/deploy. Detailed architectural likeness and venue entrances still require review; street coordinates represent street sections.

## Waterfront catalogue addition

49 contiguous IDs and unique sprite cells; previous 43 records unchanged. New waterfront atlas: 1536x1024 transparent source, 3x2 cells, WebP q82/alpha_q100, 596,220 bytes. TypeScript/build and diff whitespace checks PASS. Browser localhost:5173 showed 49 places, City Walk's 9 items, and Chinese 徐汇滨江 search opened the correct unique illustration/details; captured error/warning log empty. Broad waterfront pins use named OSM anchors, not an entire route entrance. Unrelated fuzzy geocoder matches were rejected. No commit/push/deployment; no new source modules or dependencies.

## 61-place expansion verification

Data checks PASS: 61 contiguous IDs, 61 unique sheet/cell pairs, 17 City Walk / 8 Shopping / 24 Sights / 9 Nature / 3 Food; reserved decoration icons 33–35 untouched. Existing 49 records were retained by append-only editing. Normal localhost:5173 showed 61 places and all 17 City Walk entries. Chinese searches for 新天地、思南公馆、张园 each returned the correct single result and distinct discover.webp cell. Zhangyuan artwork rendered in both Canvas and detail; desktop and 390x844 mobile detail checked. Captured browser error/warning logs empty. Existing Saved 1 state remained visible; no test changed guest plans.

The new atlas is 877,644 bytes; it is another eager startup image in the current renderer. No one-second loading or mainland-network benchmark was performed. Zhangyuan/MIX320 remain approximate street anchors; The Louis uses a parent-mall anchor. Detailed photographic likeness, venue entrances, real-device pinch and full trip regression were not verified in this catalogue-only pass.

Final checks: npm test PASS; npm run build PASS (1.58 s observed); git diff --check PASS. Existing large JavaScript chunk warning remains (5.55 MB raw / 1.40 MB gzip); this build duration is not a page-load measurement. HEAD remains the initialization commit; no commit/push/deploy.

## Layout, panel and mascot bug-fix pass

The reported failure to collapse did not reproduce in the initial browser check. Hardened the toggle with functional state updates, aria-expanded/aria-controls, an explicit 46px collapsed shell, and a non-shrinking handle; did not claim a confirmed original Safari root cause. Current desktop browser: category strip nowrap/overflow-x:auto, 309px viewport and 416px content; selecting the last Shopping chip scrolls to it (scrollLeft 106.5px) and shows 8 places. Dropdown computed appearance:none, 44px height, padding 11px 40px 11px 16px and right-inset arrow verified.

At 390x844, IFC detail collapsed and reopened three times: aria-expanded false, article invisible, shell 46px on every collapse. Final collapsed screenshot showed the map and zoom controls accessible, selected IFC preserved and only its short title handle visible. Full transparent cat and seagull rendered without circular clipping on desktop; cat also checked on mobile. Existing Saved 1 state remained. Captured browser errors/warnings empty. No data/coordinate/storage-key changes, no engine edits in this pass. Real iOS Safari/touch hardware and every OS-native dropdown were not available for verification; these remain manual checks. Typecheck and production build passed; existing oversized geography bundle warning remains. No page-load performance claim, commit, push or deployment.

## Follow-up: actual user origin and mobile sheet geometry

The user's Chrome AX state identified the actual origin as http://127.0.0.1:5174/; previous 5173-only checks did not exercise that origin. The old mobile CSS had three overlapping media blocks and positioned attribution at a fixed bottom:55%, even though the overlaid sheet could be shorter. This visibly detached attribution from the sheet boundary. The original reported failure to respond to Hide panel still was not reproduced, so do not claim its event-level cause was proven.

Replaced the overlay with two mobile grid rows: a resizable map and a content-sized sheet. Collapsed sheet is 46px; open sheet is capped to 55% of available main height with internal scrolling. Footer remains bottom:0 inside the map, and the obsolete mobile camera offset was removed because the map is no longer covered. Mobile rules consolidated; desktop sidebar retained.

Verified on 5174 at 390x844 and 608x1320: three detail hide/reopen cycles per size, article invisible and sheet exactly 46px on every collapse. Footer bottom = map bottom = sheet top (741px and 1217px in collapsed states). Open Shanghai Tower detail showed no detached attribution or overlap; list also collapsed correctly. Desktop sidebar remained 350px, article visible and chips nowrap. Browser error/warning capture empty. Typecheck and build passed; existing large-chunk warning remains. Real touch-device testing is still outstanding. No source-data/storage changes, commit, push or deployment.

## Panel chevron alignment

Replaced Unicode down/up arrows and embedded spacing with a single decorative 16px SVG chevron, an ellipsized label, flex alignment and explicit 8px gap. Chevron rotates up when collapsed. On localhost:5174 at 390x844, measured 8px icon/text gap and identical icon/text vertical centres (406.35px); button remains 45px plus its 1px divider. Collapse still reports aria-expanded=false. Typecheck/build PASS. No dependencies, commit or push.

## City-wide street/water illustration

Typecheck PASS; production build PASS (existing large geography chunk warning); whitespace check PASS. Tested the actual production spatial-index function, transpiled from engine.ts, against exhaustive feature-bound lookup in 152 deterministic/random views using all water/building/park bounds plus synthetic cross-cell and broad features: exact matches, no duplicates or omissions. Original map.txt SHA256 remains 9fe3b0298d9f71d452ea0cb96ad754265005ebdeaa2efebcd855798d612f7254. No place-data edits in this pass.

Browser checks on localhost:5174: Rockbund/Suzhou Creek and Huangpu illustrated beyond the old rectangular edge; distant Zhujiajiao roadside decoration visible; detail/search selection, zoom button and Streets only/Show art switching worked. Mobile 390x844 detail and collapse worked; captured error/warning logs empty. Water rendering order adjusted after inspection to avoid undifferentiated tunnel lines looking like new bridges across Huangpu. Complete styling uses all 43,049 street rows, 23,274 major rows, 126 water polygons and 53 river rows; it does not add missing geography. Detailed building footprint coverage remains centre-only, and parts of Zhujiajiao have no canal geometry in the supplied dataset. No real-device pinch, repeatable gesture frame-time/startup benchmark or full-city visual review was performed. No new image asset/dependency, commit/push/deploy.

## Expanded OSM buildings and hydrography

Source GeoPackage from Geofabrik, timestamp 2026-12-21T21:22:51Z. Data audit PASS for every generated chunk: file size/SHA256, finite WGS84 coordinate bounds, closed rings, opposite outer/hole winding and total counts. 155,530 building polygons; 5,549 water polygons; 11,073 waterway lines; 377 building holes and 556 water holes. Nearby feature samples (±0.01 degrees, not administrative totals): Zhujiajiao 80 buildings/26 water polygons; Wukang Mansion 2,067/2; Fangta Park 43/6; Qibao 332/4; Auto Museum 480/8; Chongming Museum 1,052/4. These are source coverage checks, not claims that all real-world buildings are mapped.

Production loadGeography function tested with deferred/mock network responses: baseline before manifest/detail, manifest deferral, maximum three concurrent requests, queue continuation, ready-state transition and failed-manifest baseline/backoff PASS. Test harness needed mock-name/projection corrections; production code was unaffected by those harness errors. No permanent mirrored implementation test file added.

Browser localhost:5174: Zhujiajiao now visibly shows the river/canal network and surrounding mapped buildings; Wukang neighbourhood shows dense real footprints. Detail selection, zoom button, mobile collapse and Streets only/Show art switching PASS; captured error/warning logs empty. Existing local production preview localhost:4173 also visibly loaded new Zhujiajiao data with no captured error/warning. npm test, npm run build and whitespace check PASS; existing large base geography bundle warning persists. Full real-device pan/pinch, constrained-memory eviction stress, cold-network first-view timings and mainland networks were not benchmarked.

Original map.txt SHA256 stays 9fe3b0298d9f71d452ea0cb96ad754265005ebdeaa2efebcd855798d612f7254; no POI or guest-storage migration. Necessary new resources only: public/geography/ manifest and chunk data. No repository clone, new service, commit, push or deploy.

## Web UI finishing and main-function regression

Validated the normal user origin http://127.0.0.1:5174/ and used the distinct http://localhost:5174/ origin for write tests, leaving the user's normal-origin saved places/plans untouched. Removed all test saved places/stops afterward; two empty test days remain only in the isolated test origin. No external message, purchase, deployment or app-navigation submission occurred.

PASS: all category counts (All61/Sights24/Nature9/Food3/CityWalk17/Shopping8); English and Chinese search; empty results; clearing query without closing mobile list; independent List show/hide; last Shopping chip reachable by horizontal scroll. Detail selection/back navigation, Chinese-name copy success toast, Save/Unsave, saved persistence across reload, Add to trip and duplicate protection, New day, day selection, two-day persistence, up/down ordering, disabled edge reorder controls and removal/empty states passed. Amap/Baidu hrefs were inspected for correct domain and URL-encoded Chinese place name; native phone handoff was not exercised.

Map pointer drag visibly translated the selected landmark, background buildings and roads together; clicking The Bund's map label opened its detail. City centre/All Shanghai, zoom buttons, Streets only/Show art and mobile collapse/reopen worked. Captured application error/warning logs were empty. Actual iPhone pinch gestures, Safari keyboard/safe-area variations and mainland network behaviour still require hardware checks.

Final compact-layout checks on the active test tab: 320x640, 390x844, 667x375, 844x390 use grid/mobile; 768x1024 and 1366x800 use flex/desktop. document scrollWidth matched viewport width in every case. A prior sizing loop targeted an inactive tab and was discarded; the six active-tab checks above are the valid results. Short open-sheet map at 667x375 remained rendered at ~120px high rather than becoming NaN. Mobile trip controls measured 44x44px; after compact heading refinement the entire first Wukang stop row fit inside the 320x640 panel (row bottom562.67px, panel bottom576px).

Mascot computed styles showed doudou-breathe/5.5s and ouou-float/4.8s with nonidentity transform matrices. Reduced-motion CSS override and live camera preference handling checked in source; OS-level reduced-motion emulation was not available in this pass. Pure tests against production load() passed valid-plan preservation, malformed JSON/structures, invalid IDs, duplicates and denied storage. Production minimum-zoom expression stayed finite for 320x40,390x120,667x120,844x127 and1366x728 map sizes.

Typecheck, production build and whitespace checks PASS. Existing large base-geography chunk warning remains; no one-second-load claim. smoke.py button names were maintained to match new accessible controls; its Python Playwright runner was not executed because UI validation used CUA. No new image, source module or dependency; original map/POI geography and accepted illustrations preserved.

## Performance pass and async-loading regression

Built and measured production on a temporary localhost:4173 preview; the user's 5174 server was untouched. Desktop 1280x720, no network/CPU throttling, first run after each build followed by two normal reloads. Browser cache was observed through Resource Timing, not forcibly emptied. Before/after all raw samples are in docs/ASSET_MEASUREMENTS.json. Baseline main JS5,558,060 bytes; new main273,167 + engine18,930 bytes. The unchanged baseline map is a separate5,268,497-byte hashed asset. First observed total resource transfer stayed about7.88MB, so this does not demonstrate a comparable total-download reduction.

Observed first baseline-map draws: before892/358.7/173.1ms; after822.3/312.7/161.1ms. After shell-effect RAF355.1/63.1/30.5ms. These are small, local and cache-dependent samples; do not convert them into a guaranteed global speed percentage. Same two native pointer drags gave24 before/23 after draw samples: p50 13.7/13.5ms; lower-order-statistic p95 18.8/14.6ms. One post-change reload had an82.3ms maximum draw outlier; it remains in the raw record. New geometry warm preparation and setup timings vary; no reliable statistical or device-wide claim.

390x844 browser-sized post-change check (not real iPhone): shell201.6ms, first map360.9ms, draw p50 6.3ms/p95 14.5ms/max32.1ms with7 samples,10 loaded chunks. Real iPhone pinch, constrained CPU, network, decoded-image/Canvas/GPU memory and mainland availability were not measured.

Failure/retry: temporarily moved only the generated dist map asset, leaving original src/map.txt untouched. Production showed a map-only retry state while search/details still worked. Selected Xintiandi before recovery, restored the generated asset and clicked Try again: map loaded, selection persisted, retry state disappeared. Its navigation-relative ~29.6s recovery timer includes the deliberate manual hold and is excluded from normal load samples. Normal user-origin5174 still showed61 places, Chinese Wukang search/details and layer switching; no diagnostic attribute outside ?perf=1; normal application error/warning capture empty.

Pure production-function tests PASS: reuse of paths without additional projections; cached groups; courtyard/water-island holes; unchanged screen anchors at scales.25/.5/1/2/4; baseline preparation retries after failure and caches success. Typecheck/build/whitespace PASS. Base map source and POI hashes unchanged. No new source/data/image file, package, service, commit, push or deployment. Existing smoke runner now waits for canvas readiness; browser checks used CUA rather than running Python Playwright.
