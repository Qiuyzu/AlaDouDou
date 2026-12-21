# Roadmap

1. **Project foundation (current):** audit, preserve V4, document current/proposed states and verify local journeys. Exit: F1/F2 evidence recorded and findings reported. Broader device/gesture verification remains open, not hidden by the build pass.
2. **Frontend design and prototype hardening:** validate persistence and IDs, strengthen regression coverage, input cleanup, accessibility and responsive edge cases. Exit: H1–H6 acceptance criteria pass; baseline map and artwork preserved.
3. **Map/content quality and performance:** measure before optimisation, improve delivery in bounded steps, verify geography/provenance and art direction. Exit: M1–M4 accepted with before/after measurements. Evaluate renderer replacement only if incremental improvements fail documented requirements.
4. **Guest offline foundation:** IndexedDB migration, downloadable guide and resilient asset caching. Exit: O1–O3 pass with offline reload, eviction and update recovery evidence.
5. **Optional account and sync:** Supabase PostgreSQL/RLS, Auth and conflict-aware outbox. Exit: A1–A3 pass, including two-user isolation and failed-network scenarios. No hosted project provisioned without instruction.
6. **Release readiness and authorised deployment:** navigation field tests, mainland connectivity, rights/publication review, free-tier review and Cloudflare Pages checklist. Exit: R1–R5 complete and explicit deployment instruction received.

Storage hardening precedes migration; IndexedDB precedes sync. Mainland hosting/Auth feasibility should be investigated early in phases 2–3 so unsuitable assumptions do not accumulate, while real hosted testing waits for provisioning authorisation. Cloudflare Pages remains the requested host; no silent provider substitution.

No calendar estimates are committed until performance, data rights and mainland feasibility are resolved. Phase 1 does not authorise phase 2 implementation, cloud account creation or public release. Each phase should retain functional regression evidence and require review before a major architecture change.

## Current checkpoint

Frontend design and localStorage are the immediate scope. Backend research is recorded in docs/INFRASTRUCTURE_RESEARCH.md, implementation remains deferred. Image measurements and staged delivery proposal are in docs/PERFORMANCE_PLAN.md; runtime optimisation is not part of this documentation initialization. Future full-product release gates do not imply requiring a backend for a clearly labelled frontend-only prototype. The one-time initialization commit/push is authorised; deployment remains unauthorised.
