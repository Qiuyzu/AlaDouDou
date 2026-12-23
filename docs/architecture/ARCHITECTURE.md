# Architecture

## Current modules

`index.html` → `src/main.tsx` → `src/app/App.tsx`. App owns tabs, query/category/district, selected place, mobile sheet and guest planning state. Shared Glyph, PlaceIcon and DistrictSelector live in `src/components/`; styles are in `src/app/styles.css`. Desktop field-guide/sidebar and mobile map-first layouts are retained, including compact landscape and reduced motion.

`src/domain/catalogue.ts` adapts readable `data/catalog/*.json` into typed renderer records. `placeById`/ID sets replace the old ID=array-index assumption. `src/storage/guest.ts` validates/persists the legacy guest key and exposes a future transport adapter. No router, map SDK, state library, backend or Auth is added.

```mermaid
flowchart TD
  Entry[main.tsx] --> App[app/App.tsx]
  Data[data/catalog] --> Domain[domain/catalogue.ts]
  Domain --> App
  Domain --> Engine[map/engine.ts]
  App --> Components[components]
  App <--> Guest[storage/guest.ts]
  Guest <--> Local[(localStorage)]
  App <-->|filtered IDs / focus / camera| Engine
  Engine --> Geometry[map/geometry.ts]
  Engine --> Art[map/illustration.ts]
  Base[data/baseline/map-v4.json?url] --> Engine
  Chunks[public/data/geography] --> Engine
```

DistrictSelector uses native select keyboard behavior. The circular Go to city centre control now sits above +/− at the map edge; the top/left locator contains only the district select. District camera scope filters Canvas POIs on all tabs, while Saved/My trip lists retain their complete content. The current map ID subset is exposed on canvas data-place-ids for regression inspection.  All Shanghai fits the municipality and clears district scope; the circular centre control clears district/search and uses the existing central framing. Explore combines district/category/query filtering. Saved/My trip are not scoped by district, so cross-district data stays visible. Opening an out-of-scope Saved/Trip place updates the selected district to that place before focusing, so the marker is visible and the dropdown stays truthful. Category choices do not replace camera gestures.

## Async map and projection

The unchanged 5,268,497-byte `data/baseline/map-v4.json?url` becomes a content-hashed asset. App mounts before dynamically importing the renderer. `atlas()` fetches/parses baseline and prepares geometry in yielded stages, returning a Promise of the controller. A latest-state/district ref applies interaction during loading/retry; cancellation covers unmount and a 20-second opening timeout. Failed loads offer a map-only retry while list/planning remain usable.

Renderer API: `zoomBy`, `home`, `central`, `fitBounds`, `focus`, `update`, `destroy`. `fitBounds` projects supplied WGS84 bounds and fits positive usable viewport dimensions. Controller consumers use stable IDs; unknown IDs are guarded. Existing focus, clustering, art and selection retain their geographical projection.

Inputs use `[latitude,longitude]` internally. `project()` in geometry.ts uses Web Mercator relative to 31.235 N / 121.49 E, unit 2^23/360. Screen displacement scales by 2^(z-15). Zoom cap is 17.5; minimum zoom fits the viewport. DPR is capped at 2. requestAnimationFrame invalidates drawing, ResizeObserver follows canvas size. Wheel zoom anchors at pointer; pointer capture supports drag/pinch; reduced motion completes transitions immediately.

Draw order retains water/land/parks, roads, buildings, pigment, decorations, sprites/badges and collision-managed labels. Screen clustering uses about 59x58 px mobile / 76x74 desktop, disabled above z17.3. Selected places draw first; trip badges indicate personal order, not routing. `illustration.ts` indexes full feature bounds in 512-unit cells, reuses Path2D batches, preserves holes, and uses deterministic tree decoration. Water begins z12.5, ripples z13.2, footprints z13.8, trees z14.15. Decorative heights/colors and bridge treatments are not surveyed attributes.

Artwork config provides atlas paths/grids and reserved decoration roles. Canvas keeps 18 numeric slots per sheet for compatibility; data source refers to sheet ID/cell. Original PNGs moved outside public, bytes unchanged; only accepted WebP atlases enter normal build delivery. No external startup tile/font/API dependency is added.

## Unified source → generated runtime geography

`data/geography/shanghai.json` is the editable named-coordinate source; `schema.json` documents its fields. Building/water polygons retain exterior and interior rings; waterways retain points. Local stable IDs do not claim original OSM object identity. Imported snapshot counts are provenance, not constraints on future edits.

`npm run data:build` validates source and deterministically compiles it into ignored `public/data/geography/`. `dev` and `build` run this first. Source/generator hashes skip unnecessary rewrites; `data:check` fully recomputes and compares output bytes. `manifest.json` has bounds, counts, source provenance and per-chunk hashes. Chunk filenames include content hashes. Source is about 83 MB, never copied to public/dist; compact generated geography is about 34 MB in total, not a first-load download.

Chunks are owned by the projected bounding-box center in 2048-unit cells; bounds include complete crossing features. At most three same-origin requests run concurrently. Water/buildings switch independently when required visible chunks are ready; baseline remains fallback. Cache uses a soft 16-entry offscreen eviction rule. Destroy aborts requests/discards paths. Failed region fetches retry after backoff on later interaction. This in-memory geometry cache is separate from the production PWA resource cache described below.

Raw conversion at the original import is documented below. The initial compact resource set has now been consolidated without dropping coordinates or holes; subsequent source→runtime generation is reproducible through the checked-in scripts. The original archive decoder is not installed as a project dependency.

### Source and deterministic conversion procedure

Input: https://download.geofabrik.de/asia/china/shanghai-261221-free.gpkg.zip . Archive SHA256: d724cb62fa794050b9e041287cb2f771c3ed6dd0e392ce027a1b519fb4fa8105. Embedded README timestamp: 2026-12-21T21:22:51Z; geometry CRS WGS84/CRS84, source axis order longitude/latitude. Conversion used Python standard-library zipfile/sqlite3/struct/json/gzip, no added runtime or development package.

1. Read gis_osm_buildings_a_free in fid order: 155,491 features; expand MultiPolygon parts to 155,530 polygon records. Read gis_osm_water_a_free, retaining fclass water/riverbank/reservoir/dock, yielding 5,549 polygon parts; exclude glacier/wetland classes from open-water paint. Read all gis_osm_waterways_free river/canal/stream/drain lines: 11,073.
2. Decode GeoPackage headers and WKB, reverse each point from [lon,lat] to [lat,lon], round to six decimals and remove consecutive duplicates. Close polygon rings; normalise outer/inner windings oppositely. Preserve 377 courtyard holes and 556 water-island holes. Do not simplify away a ring or combine unrelated geometry.
3. Compute projected bounds using the existing engine projection. Group complete polygon/line records by floor((l+r)/4096), floor((t+b)/4096); record the union of all feature bounds for each chunk. Buildings and hydrography use separate files to avoid loading buildings solely because a long waterway crosses the view.
4. Write compact JSON in deterministic cell-key order, coordinate arrays plus aligned buildingHoles/waterHoles. Store source, licence, timestamp, counts, file byte sizes, local gzip estimates and SHA256 checksums in the manifest. Keep its version and filenames together when updating. The exact extraction script is not installed as a new project module; the archived source and this procedure describe the current conversion.

Current collection: 132 building + 163 water chunks, 34,354,209 raw bytes excluding manifest; local gzip estimate 7,909,468 bytes. Largest building chunk 3,816,760 bytes, largest water chunk 400,851 bytes. These are asset sizes, not measured page-load latency. No hosted deployment or transfer compression configuration was changed.


## Future boundaries and verification

PWA shell/install guidance and visited-resource caching are implemented; see [PWA](PWA.md). IndexedDB, durable guide downloads and optional Supabase Auth/PostgreSQL/RLS remain later phases. Guest/public browsing must survive backend outages. Provider-specific navigation coordinates belong in a verified navigation adapter, not a global map offset. Mainland reachability requires real external-device evidence; localhost proves no such claim.

`?perf=1` exposes local-only canvas timing attributes without telemetry. Main JS remains separate from the baseline; prepared path reuse does not remove its download cost. See [performance plan](../performance/PERFORMANCE_PLAN.md), [testing](../quality/TESTING.md), [database](DATABASE.md) and [deployment](../operations/DEPLOYMENT.md). No new dependency, service or renderer replacement is required by this refactor.
