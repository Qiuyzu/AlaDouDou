# Data and persistence

## Scope clarification

Backend implementation is deferred while frontend design continues. The user intends account data, Authentication and Authorization to be managed together in the future backend: Supabase Auth identifies users, PostgreSQL stores their data, and RLS enforces ownership. Guest/offline storage remains a local layer, not a competing backend. See docs/INFRASTRUCTURE_RESEARCH.md for provider and email constraints.

## Implemented V4

No database, migrations, Supabase client or Auth exists. `src/places.json` contains id/en/zh/area/tip/loc/icon. IDs are integers 0–32 and also array indices throughout the renderer/UI. loc is [lat,lng], treated as WGS84; verification is pending. Category is inferred from hardcoded IDs/icons rather than stored explicitly.

localStorage key `ala.phase0.1` stores `{saved: number[], days: number[][]}`. Only saves/day contents persist; active day resets to zero on reload. JSON parse errors return defaults, but structurally invalid valid JSON is unchecked. Writes are synchronous; quota errors show a brief toast. No export, recovery, schema version, migrations or cross-tab coordination exists.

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
