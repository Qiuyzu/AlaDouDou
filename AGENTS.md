# AlaDouDou working agreement

Work only in `/Users/qiu/Desktop/MyWebsite/AlaDouDou`. This is the authoritative project, despite the chat workspace name. Do not clone or duplicate repositories. Do not commit, push, deploy, provision hosted services, or purchase anything without the user's specific instruction for that action.

Read this file, all root documentation, and relevant source before changes. Phase 1 is an audit and documentation phase; report findings before major architectural changes. Preserve the V4 renderer, artwork, functionality and English-first presentation with Chinese names. Baseline hashes are in docs/V4-baseline-sha256.json; the original README is in docs/README-V4-original.md. Original application files are left in place. Existing files were untracked at audit time: Git alone cannot recover this baseline. Do not stage or overwrite them indiscriminately.

Use React, TypeScript and Vite. Retain one geographical coordinate system for paths, sprites and hit testing. Do not replace Canvas with another engine without a measured proposal. Maintain smooth camera gestures, reduced-motion behavior, desktop sidebar and mobile sheet. Keep place IDs stable; V4 also assumes ID equals array index, so reordering requires migration.

Keep anonymous browsing and guest planning usable without network authentication. Supabase Auth/PostgreSQL/RLS, IndexedDB, offline support and Cloudflare Pages are planned, not implemented. Never put privileged keys in browser code. Every private data table needs grants, RLS and cross-user denial tests. No external fonts, map tiles, analytics or APIs should silently become startup dependencies.

Run npm test and npm run build after application changes. Use TESTING.md for browser regression coverage and record skipped checks honestly. Do not claim mainland availability based on localhost checks. Retain OSM attribution and dataset provenance. Deferred: advanced animation, Xiaohongshu, WeChat, AI itinerary generation and real-time social extraction.

Update documentation when behavior or contracts change. Report changed files, verification, outstanding risks and baseline status. Local generated node_modules, dist and .audit-npm-cache are not source and must not be committed.

## Current scope and Git authorisation

Frontend design and localStorage are the current implementation scope. Backend research is authorised; implementing or provisioning Supabase/Auth/RLS/sync is deferred. Preserve the future plan without blocking frontend design on backend delivery. Explain project work primarily in Chinese with English technical terms; app content remains English-first.

The user granted a ONE-TIME exception to commit this initialization and push it to the existing origin main branch. That exception is consumed by the initialization push; it is not standing permission. Every subsequent commit or push needs a new explicit user instruction or approval. No deploy, purchase, repository duplication or new service creation is authorised. Ignore local generated files and secrets.
