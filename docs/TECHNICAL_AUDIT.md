# V4 technical audit · Phase 1

## Scope and evidence

Inspected every supplied source/documentation file: README.md, index.html, package.json, package-lock.json, tsconfig.json, smoke.py, all five src files and three public PNGs. Parsed the full map JSON and lockfile; recorded image dimensions and source checksums. No standalone HTML export, extraction pipeline, original art project, licence file, backend or test configuration was supplied. The original README mentions a separate standalone export, which is not in this folder.

All supplied implementation files remain unchanged. README was rewritten with its original preserved in docs/README-V4-original.md. Hashes are in docs/V4-baseline-sha256.json. No duplicate repository or archive was created. Initial Git status showed all prototype files untracked, plus .DS_Store; there was no source baseline available through tracked files. Dependency install and build generated node_modules, dist and .audit-npm-cache inside this folder. No Git write operation was performed.

## What is already working

React/TypeScript/Vite, a custom Canvas 2D renderer, shared Mercator geometry/sprite/hit coordinates, continuous camera transforms, wheel/pointer/pinch code, reduced-motion support, viewport batching, clustering, bilingual search, category filters, list/detail flow, local saves and ordered multi-day planning. Dedicated desktop/mobile CSS is already present. Local build/typecheck and observed browser journeys are recorded in TESTING.md; do not expand those observations into an unperformed full smoke-test claim.

## Prioritised findings

| Severity | Evidence / impact | Recommended next step |
| --- | --- | --- |
| High | JSON.parse validates syntax only; initial.saved and initial.days accept arbitrary valid JSON. Values such as days:[] or saved:{} can break rendering/engine calls. | Validate shape, IDs and minimum one day; preserve/recover invalid originals before migration. |
| High | P[id], xy[id], places[id] and hardcoded category IDs assume ID equals array index. | Add ID lookup and explicit category; migrate references before reorder/removal. |
| High | map.txt raw string is eagerly bundled, parsed and converted to Path2D at module load. 5.51 MB JS, 1.39 MB gzip; all geometry is retained despite viewport culling. | Measure parse/path/memory cost; incrementally split level-of-detail delivery. |
| High | Three 1536x1024 PNGs total 7,983,912 bytes; decoded memory exceeds transfer sizes. | Measure and compare lossless/modern-format exports without degrading pixel edges or pigment. |
| Release blocker | Mainland static hosting, Supabase connectivity and Auth/email are untested; Cloudflare China Network is not equivalent to free Pages. | Test the full intended dependency chain before release; see DEPLOYMENT.md. |
| Release blocker | Dataset snapshot date/extraction scripts absent; DataV boundary conversion/rights and art rights unverified. | Establish reproducible provenance, verify coordinates and publication requirements. |
| Medium | No runtime errors/loading boundaries for JSON/Canvas/asset failure; sprite image errors have no recovery UI. | Add deliberate failure states and keep list discovery available. |
| Medium | destroy() cancels observers/frames but leaves DOM handlers and image.onload callbacks; callbacks can request draws after destruction. | Clear all owned handlers/callbacks; exercise mount/unmount under pending loads. |
| Medium | pointercancel only deletes the pointer; moved flag changes when fingers are added. Multi-touch release/cancel and lost capture paths lack tests. | Test interruptions and accidental selection before changing gesture behavior. |
| Medium | Canvas accessibility is a descriptive label; input relies on placeholder; state buttons lack aria-pressed; toast is not explicit live feedback. Chips are 39 px high. | Preserve list alternative; test keyboard/screen-reader flows and touch targets. |
| Medium | One monolithic React component, terse state names, duplicate mobile media blocks, any-cast asset bridge and no shared schemas. | Extract bounded components/contracts after regression coverage; keep rendering stable. |
| Medium | localStorage is synchronous, origin-local and unversioned; no multi-tab resolution, export or recovery. | Harden now, then transactional IndexedDB migration and explicit recovery. |
| Medium | smoke.py relies on fixed waits/JPEG suffix changes; npm test only typechecks; no reproducible Python test dependency manifest. | Add meaningful deterministic camera/storage/data tests and browser setup instructions. |
| Medium | Navigation uses external Chinese keyword URLs, not a verified destination/coordinate contract. | Field-test links and app/browser fallbacks; avoid unreviewed coordinate conversion. |
| Low | package.json private is string "true", empty metadata and dependencies include build/type tools; commonjs package with ESM source is handled by Vite. | Correct metadata/tool grouping in a future reviewed maintenance change. |
| Low | No ignore rules or pinned runtime config; generated output now appears as untracked. | Add reviewed local hygiene rules before any future commit. No staging performed. |

No internal routing, live opening times, hosted backend, PWA installation or offline cache is implemented. LocalStorage persistence is not offline app availability. No dependency security audit or production load benchmark was performed. No credentials are required by the supplied implementation; this is not a comprehensive security review.

## Architecture recommendation

Retain the custom renderer and existing visual layout. Begin with storage validation, stable identity and a regression harness, then measure map startup before optimising geographic/art delivery. Introduce IndexedDB/offline as a separate bounded step; add optional Supabase only after owner-isolation and sync semantics are testable. Do not introduce Leaflet, MapLibre, WebGL, new routing APIs or paid map infrastructure solely to modernise the prototype.

## Open decisions

Select named reference devices and adopt measured performance budgets; approve how the pixel-art half of the visual target is expressed without replacing current illustrations; verify dataset/asset rights and provider navigation targets; validate mainland host/Auth feasibility. No cloud provider change, paid service or major architecture change was made during this audit.

## Initialization follow-up

Following the initial audit report, the user authorised a one-time initialization commit and push to existing origin/main. Added ignore rules, Chinese README diagrams, infrastructure research and compression measurements; source/runtime/art remain unchanged. Earlier no-Git-write statements above describe the audit checkpoint, before this subsequent authorisation. Backend implementation remains deferred.
