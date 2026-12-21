# Architecture

## Current implementation

`index.html` mounts `src/main.tsx`. One React App owns tabs, filters, selected place, sheet state, saves and days. `places.json` supplies 33 records. React passes filtered IDs to `atlas()` in `engine.ts`; renderer callbacks select a place and update the scale label. CSS defines the desktop sidebar and <=760 px mobile sheet/navigation. No router, backend, state library or map SDK exists.

`map.txt?raw` is a 5,268,497-byte JSON string bundled into JavaScript. Module evaluation parses it and constructs Path2D groups before mounting the app. Layers: 16 district ring groups, 126 water polygons, 43,049 street rows, 23,274 major-road rows, 10,528 building rows, 53 river rows, 190 parks and 2,883 labels. Geometry is sampled, not comprehensive navigational data.

## Map engine contract

Inputs are [latitude, longitude]. `project()` uses Web Mercator relative to 31.235° N, 121.49° E with unit 2^23/360. Screen position is viewport centre plus projected displacement times 2^(z-15). Zoom caps at 17.5; minimum zoom depends on viewport fit. The 31.26/121.45 centre is used for municipality fit.

`batch()` groups paths by the first vertex in 1000-unit cells (270 for buildings), retaining full group bounds for viewport culling. These are draw batches, not network tiles. Draw order: water background, district land, parks/water/river, road casing/fill, offset building roofs, seeded pigment texture, decorations, place sprites/badges, place labels, street names and district labels. DPR is capped at 2. Labels use rectangular collision occupancy.

Sprites are 3x2 grids from land.png/town.png. Bases and hit rectangles share the projection. Greedy screen-space clustering uses roughly 59x58 px on mobile and 76x74 px on desktop, disabled above z=17.3. Clusters anchor to their first member, not their centroid. Selected places are sorted first. Trip badges show personal sequence, not a route.

Rendering is invalidated through requestAnimationFrame. Camera transitions use easing (typically 590/700 ms; zoom 235 ms). Reduced motion completes immediately. Wheel zoom anchors at pointer position; pointer capture supports dragging and two-pointer pinch. ResizeObserver updates canvas size. `destroy()` disconnects observer/cancels frames but does not clear handlers or image callbacks.

Public renderer API: zoomBy, home, central, focus, update, destroy. Preserve this boundary during incremental refactoring. See audit for input-cancellation and storage weaknesses.

## Proposed incremental structure (not implemented)

Keep the Canvas renderer while extracting pure projection/camera/clustering functions, typed data validation, React layout components, and a storage repository. Add IndexedDB as guest source of truth, then an optional Supabase adapter. Service worker owns versioned static/offline assets, not application state. Content and geography stay available without authentication. Remote outages must not block local browsing or edits.

Separate identity from array order via an explicit ID lookup and a reviewed migration. Keep WGS84 inputs explicit; provider-specific GCJ-02/BD-09 conversion belongs only in a verified navigation adapter. Do not apply a global offset to compensate for mixed provenance.

Future data optimisation should compare level-of-detail chunks, lazy parsing and worker preparation against measured baseline. No renderer replacement or new spatial service is justified yet. Maintain deterministic art and hit-testing equivalence when changing batching.

## External boundaries

Supabase will hold optional private user data protected by RLS; the client gets only a publishable key. IndexedDB supplies guest/offline state and an idempotent sync outbox. Cloudflare Pages is the requested future static host. Mainland reachability, Auth/email dependencies, data redistribution and publication requirements remain release gates. See DATABASE.md and DEPLOYMENT.md.

## Current scope checkpoint

Continue frontend design with localStorage; future backend boundaries are plans only. Research recommendation and cost/network evidence: docs/INFRASTRUCTURE_RESEARCH.md. Data and image delivery proposal with measured WebP experiments: docs/PERFORMANCE_PLAN.md. No renderer, runtime assets or storage behavior changed in initialization.
