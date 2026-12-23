# Product requirements

## Current development scope

Current work is frontend design, map interaction and localStorage. Backend requirements remain the future product direction, not the current implementation milestone. Research is allowed; no Auth/database provisioning or backend implementation yet. A frontend-only release does not promise cloud accounts/sync; network checks cover the dependencies actually enabled.

## Purpose and audience

Help international travellers discover Shanghai through a readable illustrated map, recognise English and Chinese place names, save favourites and assemble personal day plans. Browsing and guest planning must remain useful when connectivity is unreliable.

## Confirmed requirements and current coverage

| Requirement | Current status | Release acceptance |
| --- | --- | --- |
| React + TypeScript + Vite | Present | Reproducible install, typecheck and production build |
| OSM-based geographical data | Preserved V4 + generated OSM supplement | Provenance, attribution and alignment verified |
| 50% watercolour + 50% pixel art | Direction partially represented | User-reviewed reference views demonstrate both visual languages |
| 2.5D illustrated landmarks | Independent source-informed landmark sprites | Recognisable landmark artwork anchored to correct geography |
| Smooth continuous zoom/pan | Implemented | Pointer, wheel, touch and cluster tests pass on real devices |
| Mobile-first; dedicated desktop/mobile | Implemented at 760 px | 320/390/760/761/1366 px, portrait and landscape usable |
| English-first, Chinese names | Present | Search/details/list/navigation preserve both names |
| DouDou calico cat; OuOu seagull | Transparent character atlas + reduced-motion idle loops | Recognisable consistent roles in both layouts |
| Supabase Auth/PostgreSQL/RLS | Absent | Optional sign-in; owner-only data; cross-user tests pass |
| IndexedDB / durable offline guide | Not implemented; PWA visited cache only | Guest edits survive offline reload after explicit asset download |
| PWA / Home Screen | Local implementation | Actual iPhone HTTPS install, standalone and two-release update evidence |
| District discovery | 16-district selector + Canvas POI subsets | All Shanghai/reset, combined filters and cross-district guest preservation |
| Cloudflare Pages | Absent | Approved deployment passes production checklist |
| Mainland access without VPN | Unverified | End-to-end tests on mainland carrier networks pass |
| Free-first infrastructure | No service accounts | Cost/limits documented before provisioning; no paid requirement silently added |
| Amap/Baidu navigation | Keyword links | Correct destinations verified on iOS/Android and browser fallback |

## Core journeys

1. Open the map without signing in, search Bund or 外滩, open details and copy the Chinese name.
2. Save a place, reload, and find it in Saved.
3. Add stops to separate days, reorder/remove them, and recover the plan after reload.
4. Download an offline guide, lose connection, reopen it and continue editing locally (future).
5. Optionally sign in and explicitly merge guest data without exposing another user's plans (future).
6. Open a chosen place in Amap or Baidu, with a clear fallback if the app is absent.

## Scope boundaries

PWA manifest, local icons, Safari install instructions and bounded visited-resource caching are implemented locally; real-iPhone HTTPS install/update remains unverified. IndexedDB/full offline download is still future work.

No internal turn-by-turn routing, live opening-hours promise or automatically optimised itinerary in the initial release. Deferred features: advanced animations, Xiaohongshu integration, WeChat integration, AI itinerary generation and real-time social media extraction. Essential camera easing remains in scope.

## Release gates

No loss of V4 functionality or visual direction. Data migration preserves stable identities. Accessibility and offline failure states are testable. Mainland browsing, auth and navigation are measured separately; a working static page is insufficient. Deployment and provider creation require the user's specific instruction. Remaining content/licensing/publication questions are unresolved gates, not claims of compliance.
