# AlaDouDou working agreement

Work only in `/Users/qiu/Desktop/MyWebsite/AlaDouDou`. Do not clone or duplicate repositories. No commit, push, deploy, provisioning or purchase without a new specific user instruction. The earlier one-time initialization push authorization is consumed. Explain work in Chinese with English technical terms; app content remains English-first with Chinese names.

Read README.md, docs/README.md and relevant modules/docs before changes. The user authorized the current modular refactor and district dropdown; preserve accepted artwork, geography and behavior. Historical audit documents contain paths from audit time. Original baseline hashes and relocation paths are in docs/audit/V4-baseline-sha256.json; original README is docs/audit/README-V4-original.md. Preserve data/baseline/map-v4.json and data/artwork/original PNG bytes.

## Structure and contracts

- src/main.tsx mounts src/app/App.tsx; src/app/styles.css owns responsive styling.
- src/components contains shared controls; src/domain/catalogue.ts adapts data/catalog JSON and owns search/ID lookups.
- src/storage/guest.ts owns legacy key ala.phase0.1 and validation. IDs are stable identities, never array indices. Preserve valid guest saves/day order and compatibility with unversioned legacy JSON.
- src/map/engine.ts owns Canvas camera/gestures/async atlas; geometry.ts and illustration.ts contain shared projection/drawing. Do not replace the engine without a measured proposal. All paths, sprites and hit tests use the same projection.
- data/catalog is the editable place/category/district/artwork source. Avoid fixed counts or hardcoded category membership. Keep artwork references and provenance.
- data/geography/shanghai.json is the single readable named-coordinate source. Keep stable local feature IDs, WGS84, polygon holes, source/licence metadata. These IDs are not original OSM object IDs. Do not manually edit generated public/data/geography chunks; npm run data:build recreates them.
- data/exports and public/data/geography are generated and Git-ignored. Do not import the large canonical source into browser code or copy it to public. Original PNGs remain outside public.

Preserve desktop field-guide and mobile map-first layouts, horizontal category scrolling, unified SVG controls, consistent chevron gaps and 44px mobile actions. Lightweight mascot animation is implemented; retain prefers-reduced-motion. Advanced frame animation is deferred. All Shanghai includes all districts; District selection hides out-of-district POIs on Canvas for all tabs; Saved/My trip lists retain cross-district content. Never delete guest data when changing camera scope.

## Scope and validation

Frontend/localStorage only. Backend research is allowed; Supabase Auth/PostgreSQL/RLS, IndexedDB and cloud sync are not yet implemented. PWA manifest/install guidance and production-only Service Worker are now implemented; see docs/architecture/PWA.md. Keep dev unregistered, shell/version inventory coherent, geography cache bounded, unknown/private/external requests uncached and updates waiting until old clients close. Do not force reload an open itinerary. No privileged browser keys. Future private tables require grants, RLS and cross-user denial tests. No external fonts, tiles, analytics or APIs should silently become startup dependencies. Retain OSM attribution/provenance; localhost checks do not prove mainland accessibility.

Run npm test and npm run build after app changes; npm run data:check after geography/generator edits. Tests must allow adding/reordering places and categories while enforcing stable IDs, valid references and guest compatibility. Browser regression guidance is docs/quality/TESTING.md. Use isolated local origins for write regression; do not overwrite user data. Record skipped checks honestly.

The baseline is emitted through ?url as a hashed asset, fetched by the dynamically imported renderer. Preserve loading/retry/unmount cancellation and latest UI state/district synchronization. Preserve prepared path reuse, polygon holes and sprite anchors. ?perf=1 is local diagnostic instrumentation, no telemetry or public performance guarantee. Update docs when contracts change; do not claim a one-second load without measured conditions.
