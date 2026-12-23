# Deployment plan · not executed

## Current build boundary (no deployment)

`npm run build` first runs data:build from the checked-in readable data/geography/shanghai.json. Generated public/data/geography is Git-ignored; CI/build must run the complete command rather than vite build alone. The source file and original PNGs are outside public and are not copied to dist. Deploy only dist after future explicit authorization.

Future cache policy: revalidate manifest.json; content-hashed chunks may use immutable caching. Keep builds coherent and old hashed assets available during rollout. Production-only Service Worker/cache/update lifecycle is now implemented; see [PWA](../architecture/PWA.md). Serve sw.js and HTML with revalidation; do not immutable-cache sw.js. Do not omit the build-pwa step. Domain suffix or a successful local run does not prove mainland reachability. No hosting, DNS or account change was made.


Phase 1 is local only. No deployment, domain purchase, cloud project, provider account or hosted database was created. No automatic Git connection is authorised. Cloudflare Pages is the confirmed intended static host; free-first and mainland access are constraints requiring validation.

## Future build contract

Vite application; build command `npm ci && npm test && npm run build`; output `dist`; root is this repository. Pin a verified supported Node version in future configuration. Root-path asset references assume a domain root deployment. Local build currently needs no environment variables. Manifest/icons and generated dist/sw.js are supplied; no Cloudflare integration, redirects or production security-header configuration has been provisioned.

Once Supabase is implemented, only its project URL and publishable browser key may be exposed through appropriately named VITE_ variables. Treat all VITE_ values as public. Never include secret/service-role credentials. Auth redirect allowlists must match approved local/preview/production origins; do not make every preview an unrestricted redirect target.

## Mainland feasibility gate

Cloudflare's [China Network FAQ](https://developers.cloudflare.com/china-network/faq/) says Pages is not available in Mainland China and notes possible extension from a global zone. Its [China Network overview](https://developers.cloudflare.com/china-network/) describes a separate Enterprise subscription. Neither establishes that a free Pages site is reliably reachable without VPN from mainland users. Global-host reachability and hosting inside mainland China are separate questions. Do not interpret this as proof that every global Pages domain is blocked.

Before committing to a release design, test the intended domain, asset delivery, Supabase API/Auth and email delivery, and Amap/Baidu independently on at least two mainland carrier networks, mobile and fixed broadband where possible, plus overseas controls. Record location, carrier, date, DNS/TLS success, request failures and latency with VPN disabled. Do not claim this gate passed from localhost. If requirements conflict, present measured options to the user; do not buy an Enterprise plan or replace the requested host silently.

## Checklist after explicit authorisation

1. Recheck current Pages and Supabase free-tier limits and document capacity/cost assumptions; no paid upgrades without instruction.
2. Resolve source/art licensing, coordinate provenance and applicable public-map publication questions with qualified review.
3. Run [TESTING](../quality/TESTING.md) regression checks and, when backend is implemented, RLS tests; inspect final bundle for secrets and external startup dependencies.
4. Create only the specifically authorised resources. Upload/build a preview only after deployment instruction; verify asset paths, attribution, mobile layout, auth redirects and navigation.
5. Add reviewed security headers; CSP must allow only required origins, image assets and existing inline/style behavior. Cache hashed assets immutably; HTML and service worker must revalidate; version large public sprites explicitly before long-lived caching.
6. Verify guide update/rollback compatibility with IndexedDB schema and outbox. Keep migration recovery available; reverting static files alone cannot reverse user data changes.
7. Release only after mainland and overseas checks pass. Retain prior known-good build information and a tested rollback procedure. Monitor errors with minimal personal data and explicit provider/cost review.

Current deployment blockers: no production network evidence, no complete rights/provenance record, large startup bundle, no offline mechanism, no Auth/RLS implementation and no production regression suite. Future hosting work must not turn guest browsing into a dependency on login or overseas APIs.

## Frontend-only and domain clarification

Current scope is design/frontend with localStorage; backend remains deferred. The user reports a portfolio on a custom domain loads in Shanghai without VPN; this is useful evidence for keeping Pages + custom domain as the first candidate, not an AlaDouDou network test. A .cn/.hk suffix does not choose server location. See [INFRASTRUCTURE_RESEARCH](INFRASTRUCTURE_RESEARCH.md) for official sources and alternatives.

For an explicitly labelled frontend-only release, test static/map/navigation dependencies actually used; Auth/RLS gates apply when those features are enabled. Preserve all future full-product requirements. The initialization commit/push exception has been consumed; it grants no further Git write permission, Pages integration, deployment, DNS change or domain purchase.
