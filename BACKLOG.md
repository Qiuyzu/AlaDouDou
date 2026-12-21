# Prioritised backlog

P0 blocks the next phase or release; P1 is required within its phase; P2 is polish. These are development phases, not delivery-date promises. Application changes start after the Phase 1 findings have been reported.

| ID | Priority / phase | Work | Acceptance criteria |
| --- | --- | --- | --- |
| F1 | P0 / 1 | Audit and baseline | All original source/docs read; original README and hashes preserved; ten requested docs linked; no source/art changes |
| F2 | P0 / 1 | Local verification | Locked install, typecheck, build and browser journeys recorded with limitations |
| H1 | P0 / 2 | Storage validation | Malformed JSON, wrong shapes, unknown IDs and unavailable storage do not crash; valid guest saves/days survive |
| H2 | P0 / 2 | Explicit identity/schema | ID lookup and typed validators replace index assumptions; migration test preserves all 33 legacy references and personal order |
| H3 | P1 / 2 | Regression harness | Repeatable desktop/mobile search, saves, multi-day ordering/removal, reload, wheel/pinch/pan and cluster tests pass |
| H4 | P1 / 2 | Lifecycle/input handling | Pending frames, image callbacks and handlers cleaned up; pointer cancel/lost capture and multi-touch release cannot select accidentally |
| H5 | P1 / 2 | Accessibility/responsiveness | Search labelled; selected states and feedback announced; keyboard list journeys pass; 320/390/760/761/1366 px and landscape reviewed |
| H6 | P1 / 2 | Development hygiene | Reviewed ignore rules exclude generated files; clear dev/test scripts; lockfile stable; no automatic staging or commit |
| M1 | P0 / 3 | Performance baseline | Startup parse/path time, first interactive, frame p50/p95, memory and payload measured on named low-end mobile and desktop |
| M2 | P1 / 3 | Data/art delivery | Compare lazy LOD chunks and image formats against baseline; visual anchors/labels and hit tests unchanged; startup no longer requires all city detail |
| M3 | P0 / 3 | Provenance/coordinates | Snapshot date, reproducible pipeline, rights and WGS84 alignment recorded; representative landmark entrances checked |
| M4 | P1 / 3 | Art contract | User-reviewed watercolour/pixel balance and recognisable landmark references; both mascots retained |
| O1 | P0 / 4 | IndexedDB migration | Transactional legacy import, rollback/retry, unknown IDs and quota denial tests pass without losing original data |
| O2 | P0 / 4 | Offline app/assets | Explicit guide download reports progress/size; warm offline reload works; missing download message; cache update/eviction recovery verified |
| O3 | P1 / 4 | Offline edits/recovery | Saves and trip order survive reload offline; export/recovery path; interrupted updates preserve usable previous guide |
| A1 | P0 / 5 | Supabase schema/RLS | Reproducible migrations; anon and two-user CRUD/parent reassignment denial tests pass; no privileged client key |
| A2 | P1 / 5 | Optional Auth | Sign-in/out/session expiry tested; failed auth leaves guest browsing usable; no forced login for discovery |
| A3 | P0 / 5 | Sync and account isolation | Idempotent outbox, deletion tombstones, guest merge, conflicting reorder and sign-out isolation tests pass |
| R1 | P0 / 6 | Navigation | Amap/Baidu destination and absent-app fallback checked on iOS/Android; Chinese names encoded; coordinate conventions explicit |
| R2 | P0 / 6 | Mainland validation | Static assets, Supabase Auth/API/email and navigation checked without VPN on at least two mainland carriers and overseas control; failures block launch |
| R3 | P0 / 6 | Publication/rights | Dataset/art redistribution and applicable map-publication requirements reviewed by qualified reviewer; unresolved items block release |
| R4 | P0 / 6 | Approved Pages release | User specifically authorises deploy; preview/production checks pass; asset headers, cache update and rollback verified |
| R5 | P1 / 6 | Free-first operations | Current free limits/quotas documented before provisioning; no surprise spending; recovery and usage monitoring defined |

Deferred and outside these phases: advanced animation, Xiaohongshu, WeChat, AI itinerary generation, real-time social extraction. Do not start them implicitly.

## Current scope and additional acceptance criteria

Continue frontend design before implementing backend. Existing A1–A3 remain deferred until explicitly resumed. A future frontend-only release is evaluated against enabled features; it does not claim Auth/sync or need those disabled features to pass first.

| ID | Priority / phase | Work | Acceptance criteria |
| --- | --- | --- | --- |
| F3 | P0 / 1 | README and scope clarification | Chinese overview; local commands; actual directory tree; current/future Mermaid diagrams; frontend-only state explicit |
| F4 | P0 / 1 | Free-first infrastructure research | Official sources, cost limits, custom-domain distinction, mainland/overseas endpoint test plan; no provisioning |
| F5 | P1 / 1 | Compression feasibility | Original images unchanged; repeatable byte measurements; no unsupported load-time claim |
| D1 | P1 / 2 | Frontend design iteration | User-reviewed mobile/desktop visual changes retain map/search/save/trip journeys and both mascots |

Initialisation Git authorisation applies once only, to this baseline/doc commit and main push. All later commit/push actions require renewed user authorisation; deployment is separately gated.
