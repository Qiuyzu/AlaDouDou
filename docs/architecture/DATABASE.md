# Data and persistence

## Scope clarification

Backend implementation is deferred while frontend design continues. The user intends account data, Authentication and Authorization to be managed together in the future backend: Supabase Auth identifies users, PostgreSQL stores their data, and RLS enforces ownership. Guest/offline storage remains a local layer, not a competing backend. See [INFRASTRUCTURE_RESEARCH](../operations/INFRASTRUCTURE_RESEARCH.md) for provider and email constraints.

## Current frontend data

No database, Supabase client, Auth or migration has been provisioned. Public content is editable JSON in `data/catalog/`: places, categories, districts and artwork. Place fields are `id`, `name.en/zh`, `districtId`, `categoryId`, `description`, named `location.latitude/longitude`, artwork/provenance. `src/domain/catalogue.ts` validates references and adapts records to existing renderer fields. Stable IDs are independent of array order; filters derive from category data.

`src/storage/guest.ts` retains localStorage key `ala.phase0.1`. Writes use `{schemaVersion:1,saved:number[],days:number[][]}`; old unversioned records remain readable. Loading catches malformed/denied storage, validates stable IDs, removes duplicate/invalid references, preserves valid order and supplies at least one day. Active day remains UI-only. Removing a catalogue record makes its old local reference invalid; archival/unpublish behavior is a future task. Storage quota failures do not add cloud fallback. Cross-tab sync and user recovery UI remain unimplemented.

`npm run data:export` creates ignored `data/exports/catalogue-backend.json`, with public categories/districts/places/artwork rows. Place IDs become `place-N`, keeping unique `legacy_id` for a future guest migration. It includes descriptions, WGS84 points and provenance; it does not export user browser data or contact a server. `exportGuestState` is a separately tested transport adapter for ordered saved IDs/days/stops; no upload endpoint or UI exists.

JSON is an editing/transport format. Future PostgreSQL uses related tables with foreign keys and ownership policies, not one account-sized JSON document. Add categories/districts/artwork metadata to the future content model; preserve stable identifiers when importing. Auth identifies the owner server-side; an exported user ID must never establish authority.

## Proposed PostgreSQL model (design only)

| Table | Key / constraints | Purpose |
| --- | --- | --- |
| places | stable text id; unique legacy_id; en/zh nonempty; category; latitude [-90,90]; longitude [-180,180]; published | Curated public place content |
| profiles | id UUID references auth.users; optional display_name | Minimal user preferences; no email duplication |
| saved_places | primary key (user_id, place_id); user FK; place FK | Favourites |
| trips | UUID id; owner_id; title; revision; timestamps | Private itinerary root |
| trip_days | UUID id; trip_id FK; position >=0; unique(trip_id,position) | Ordered days |
| trip_stops | UUID id; day_id FK; place_id FK; position >=0; unique(day_id,position); unique(day_id,place_id) | Ordered unique stops per day |

Cascade user/trip/day deletions through private descendants; restrict deletion of referenced places and unpublish them instead. UUIDs for new private records are generated client-side to allow offline creation. Index ownership and foreign-key paths used by policies. Reordering should use a transaction with deferred position uniqueness or equivalent atomic RPC; no partial position updates. No PostGIS dependency is needed for the initial point catalogue; evaluate it only for a measured requirement.

## Grants and RLS plan

Enable RLS on every exposed table in the same migration as grants and policies. Unauthenticated/public clients can SELECT published places only. Catalogue writes are a trusted administrative operation. Authenticated users can SELECT/INSERT/UPDATE/DELETE only their own profiles, saves and trips; UPDATE uses both USING and WITH CHECK to prevent ownership reassignment. Days and stops use EXISTS ownership checks through their parent trip for old and new relationships. Deny all private access to anon; do not accept owner IDs from UI as proof of ownership.

Test unauthenticated, user A and user B for every CRUD operation, including moving a day/stop into another user's trip and ownership changes. Secret/service-role keys bypass RLS and must never enter Vite variables or browser bundles. See [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [API keys](https://supabase.com/docs/guides/getting-started/api-keys). No SQL or hosted resources were created in Phase 1.

## Proposed IndexedDB and sync contract

Stores: metadata/schema_version, places/content_version, guest saves, trips/days/stops, outbox and sync cursors. Validate and migrate localStorage once transactionally; map legacy integers to stable IDs; retain the old value until successful verification. Unknown references are quarantined/reported rather than crashing or silently deleting valid records. No sign-in required for guest edits.

Commit local edits and outbox entries in one IndexedDB transaction. Each operation has UUID, base revision and tombstone when deleted. Retries are idempotent; ordering changes conflict at day revision level. Do not silently last-write-win an entire itinerary: expose conflict recovery/duplicate plan choices. Preserve pending edits during outages. Account data is scoped by user; sign-out locks/clears its local cache under a documented policy while retaining independent guest plans. Guest-to-account merge is explicit, deduplicates saves and preserves trip content. Implement and test these rules before enabling sync.

## Content provenance

OSM-derived geometry/places are documented as ODbL; boundaries are DataV with approximate conversion. Capture snapshot dates, extraction/conversion scripts, licensing evidence and coordinate reference metadata before replacing the dataset. Artwork has no supplied licence. No live opening hours, ticket prices, personal location tracking or social extraction is currently stored.

## PWA resource cache is not the user database

Production Cache Storage holds public shell/map/art resources only. Guest JSON stays in localStorage; no account upload, IndexedDB migration, durable guide package or cloud sync was added. The worker avoids unknown/private/external requests. See [PWA](PWA.md) for offline and update limits.

## Geographic source and runtime data

`data/geography/shanghai.json` consolidates the supplement into one readable source. Named coordinate fields, feature IDs and polygon exterior/interior rings are described in [data guide](../../data/README.md). IDs are local stable identities, not original OSM object IDs. `npm run data:build` validates and generates compact, content-hashed chunks under ignored `public/data/geography/`. The source is outside public and never imported into frontend code. Guest data is never mixed into these public resources.

The original compact V4 map is preserved byte-for-byte at `data/baseline/map-v4.json`. OSM provenance/checksums/holes are retained. Future backend geography hosting is optional; ordinary public map browsing must remain independent of authentication.
