# AR on the Table functional release plan

Reviewed 7 December 2026 against local and GitHub `main` commit `7025d1f6107d58cadd26a4c3daaf8b508d787571`.

## Conclusion

This is a working menu prototype, not yet a restaurant-operable AR product. Keep React, Vite, FastAPI, SQLAlchemy, Alembic and the planned Vercel/Neon deployment. Complete content, publishing and the guest journey before declaring a functional release; start real-dish asset production early because it depends on restaurant input and physical devices.

The [original backlog](./AR_Menu_PBI_Backlog.csv) contains 51 PBIs: 36 MVP, 12 Release 2 and 3 Later. All are marked Backlog, despite several implemented capabilities. Use the [reassessed backlog](./AR_Menu_PBI_Reviewed.csv) for execution: it preserves original wording and adds evidence, goal, dependencies, revised acceptance and recommended release. It does not silently mark partially satisfied original criteria Done.

## Review findings

| Severity | Finding and evidence | Consequence and next action |
|---|---|---|
| Release blocker | [Review and AR endpoints](./coconut-grove/backend/app/api/routes.py) return planned/empty responses; [schemas](./coconut-grove/backend/app/schemas.py) hardcode AR as planned. | A successful HTTP response is not a completed feature. Implement real asset contracts; implement reviews in the extended release or retain an honest empty state. |
| Release blocker | [Preview](./coconut-grove/frontend/src/PreviewPage.tsx) always renders the avocado GLB. The dish query only changes its displayed name. | No actual dish or portion is previewed. Map approved portion assets to the viewer and prove scale on phones. |
| Release blocker | [Models](./coconut-grove/backend/app/models.py) lack availability, typed allergen states, staff identities, review persistence and asset approvals. Public routes are read-only. | Staff cannot operate the product. Add migrations, protected write APIs and a small staff UI before pilot. |
| Release blocker | [Catalog source](./coconut-grove/backend/data/published-menu.json) contains third-party reference data; [details](./coconut-grove/frontend/src/DishDetails.tsx) explicitly defer ingredients, portions and reviews. | Obtain restaurant-approved content. Never infer dietary safety or invent serving measurements. |
| High | [Menu selection](./coconut-grove/frontend/src/MenuPage.tsx) is component state, not a dish URL; [navigation](./coconut-grove/frontend/src/App.tsx) resets scroll on route changes. | Dish deep links, browser Back and return-from-preview restoration are incomplete. Add URL-based dish/portion selection and restoration. |
| High | [Dish cards](./coconut-grove/frontend/src/DishCard.tsx) do not render photos or most requested facts. Search and favorites exist, but dietary/range/allergen filters do not. | Complete the information flow after the data contract is trustworthy. |
| High | [Frontend scripts](./coconut-grove/frontend/package.json) provide a build but no frontend tests, lint or performance CI. | Build success does not establish accessibility, regression safety or phone performance. Add targeted checks and CI. |
| Setup blocker | Backend virtual environment references missing `C:\Users\hp\AppData\Local\Programs\Python\Python313\python.exe`; system Python is inaccessible and `py` is absent. | Recreate the environment using a supported installed Python; do not treat historical backend test results as current passes. |
| Documentation drift | [Requirements](./PROJECT_REQUIREMENTS.md) still describe no implementation and undecided stack; parts of the [AR plan](./AR_IMPLEMENTATION_PLAN.md) also predate implementation. | Reconcile planning documents in G0. Current source and decision log establish the implementation baseline. |

## Backlog reconciliation

- PBI-01: retain the existing React/Vite scaffold; do not rebuild in Next.js/Tailwind solely to match old wording. Add missing lint and CI.
- PBI-02/37/48: replace Supabase-specific assumptions with a selected identity provider and server-enforced restaurant-scoped authorization through FastAPI. Neon is not Supabase Auth. RLS is a separate defense-in-depth choice, not something already implemented by SQLAlchemy filters.
- PBI-03: keep isolated sample fixtures for testing; do not replace the sourced catalog with 12 fabricated production dishes. Confirm a small launch catalog with the restaurant.
- PBI-06/26: keep data-driven categories and the established fixed navigation. Seven categories and floating navigation are not functional necessities.
- PBI-14/18/19: use the existing model-viewer integration for 3D and AR. Defer an image-sequence engine and custom Three.js/R3F renderer unless an actual requirement justifies them. This is a proposed acceptance change, not completion of the original sequence-viewer PBI.
- PBI-12/41/51: move availability and timely propagation into the core release; an operational menu must communicate sold-out status.
- PBI-27: retain existing device-local favorites even though the original CSV schedules them later.
- PBI-29/30 depend on review storage/moderation originally scheduled in Release 2. Core pilot may show an honest empty state; working reviews require PBI-31/42 together. Do not ship demo reviews as real feedback.
- PBI-40: require photos and approved GLB/USDZ upload/delivery, not batch sequence processing for the selected viewer path.
- Actual dish AR, measured scale, iPhone asset delivery and handoff recovery are missing as explicit CSV deliverables. G4 below makes them launch gates.

These are recommended scope corrections. Original acceptance remains available in the reviewed CSV for product-owner reconciliation in G0.

## Definition of functional

A guest scans a public HTTPS link without login, finds an available restaurant-approved dish, reads its actual price/portion/ingredient information, optionally previews an approved serving on a supported phone, and returns to the same dish. Unsupported phones retain useful photos and details. Authorized staff can safely update and publish menu changes without a developer. No demo action is represented as persisted functionality.

**Core AR pilot:** one restaurant, a restaurant-approved launch subset, at least three measured AR portions, staff operations, public browsing and fallback, deployment and release checks. Other approved dishes may be photo-only. Three assets should exercise a solid dish, detailed/leafy dish and glossy/difficult case; replace an unsuitable case only with recorded evidence.

**Extended release:** persisted moderated reviews, advanced filtering, recommendations, analytics and convenience tooling. Ordering/payment, native apps, live kitchen predictions and verified-diner claims remain out of scope.

## Goal based execution

Owners below are roles to assign, not people already committed. Estimates require G0 discovery; no delivery date or capacity is assumed. G0 through G5 are outcome gates, not fixed-duration sprints.

### G0 Establish a reproducible baseline

**Outcome:** another developer can run and verify this version from documented steps.

**Work:** repair Python setup without committing local environments; install declared dependencies in a fresh environment; run backend tests and migration checks; retain the passing frontend build; add lint and CI; reconcile stale requirements and reviewed acceptance; choose launch dishes, target devices, allergen list, auth approach and content owner. Confirm whether proposed core/extended review split is acceptable.

**PBIs:** 01, foundation part of 02, 03, 04, 50; start 47. **Dependencies:** none. **Owner:** engineering lead with restaurant/product owner.

**Exit:** clean checkout setup succeeds; backend suite and fresh migration pass; frontend typecheck/build and agreed lint pass in CI; no secrets tracked; scope decisions recorded. Retain original data and migrations. Explicitly test PostgreSQL as well as SQLite before production.

### G1 Make menu data trustworthy

**Outcome:** published data can support real guest decisions.

**Work:** migrate explicit available/sold-out state separate from draft/published; add restaurant hours/logo settings, dish/portion measurements, photos/alt text, prep range/scope/update time, dietary approvals and per-allergen Contains/May contain/Unknown states. Keep unknown distinct from absent; never derive safety from dish names. Create a shared server-side publication validator with required fields and approval metadata. Separate reference/demo records from the approved launch catalog.

**PBIs:** 02, 03, 05, 07, 11, 12, 20, 21, 22, 39. **Dependencies:** G0. **Owner:** backend engineer and restaurant content owner.

**Exit:** every launch dish has approved price/currency, photo, ingredients, portion and relevant prep/spice data; every configured allergen has an explicit state, including Unknown where genuinely unresolved. Unknown is never called allergen-free. Missing mandatory content blocks publication; photo-only dishes remain valid. Tests prove validation, null semantics, migration behavior and published-only reads.

### G2 Let authorized staff operate the catalog

**Outcome:** the restaurant can maintain content without editing JSON or the database directly.

**Work:** choose an identity provider and verify tokens/session server-side; add restaurant-scoped roles, protected draft CRUD, preview, publish/unpublish, availability and settings screens; enforce the G1 validator on every publish path. Use private staging/object storage and approved public media URLs, not serverless local uploads. Validate file signatures, sizes and content; constrain image processing and model validation; version assets, record approval and audit actor/time. Soft-delete referenced records.

**PBIs:** 05, 37, 38, 39, 40, 41, 48, 51. **Dependencies:** G1 schema/validator and G0 auth decision. **Owner:** full-stack engineer.

**Exit:** guest writes fail; cross-restaurant access fails; expired/invalid sessions fail; drafts and unapproved media never leak; malformed/oversized uploads fail. A staff publish or sold-out change reaches a second guest session within a proposed 60 seconds, including caches. Price updates preserve integer minor-unit arithmetic. Define rollback/unpublish and audit verification.

### G3 Complete the guest journey

**Outcome:** QR to dish to preview to return works without losing context.

**Work:** implement stable dish and portion URLs backed by the existing dish endpoint; support refresh and browser Back; preserve search/category/pagination/scroll across detail and preview. Parse and bound table parameters safely and retain valid table context. Render real photos and typed facts; label sold-out items; retain search, loading/retry/empty states and favorites. Implement essential dietary/allergen controls only from G1 data; add the wider combinable filter set in the extended release. Keep complete dish facts outside AR. Replace or clearly separate local review demo UI from production actions.

**PBIs:** 06–13, 17, 20–22, 24–27, 49; empty states for 29/30. **Dependencies:** G1 public contract; G2 needed for operational acceptance. **Owner:** frontend engineer.

**Exit:** valid/invalid QR contexts, deep-linked dish refresh, unavailable/missing dish, empty search, API failure/retry and denied local storage behave usefully. Back and return restore the same dish/portion and browsing state. Keyboard and touch can complete the journey at 320px and common phone/tablet/desktop sizes. No camera request during browsing. No fake review persistence or unconditional dish-AR button.

### G4 Prove real dish AR

**Outcome:** selected restaurant servings appear at a credible scale on supported phones.

**Work:** begin capture/measurement with the restaurant during G1, then integrate after G1 asset contract. Produce matched versioned GLB and prevalidated USDZ assets, measured in meters with plate-bottom origin; record portion linkage, byte size, dimensions and approval. Return actual approved URLs from the AR API. Load only the selected portion on demand; provide poster/photo fallback, loading/cancel/retry, accessible rotate/zoom/reset alternatives and reduced-motion behavior. Configure initial real scale and restrict resizing where supported; document platform limitations. Handle launch rejection, permission denial, tracking interruption where exposed and return restoration. Do not claim native placement events the platform does not expose.

**PBIs:** revised 14–19, 40 plus new AR-01 through AR-04 in the reviewed CSV. **Dependencies:** G1 portion/content contract, G2 asset approval/delivery, G3 return state; asset capture can start earlier. **Owner:** 3D/content operator and frontend engineer.

**Exit:** at least three approved portion assets; physical iPhone Safari and Android Chrome evidence over HTTPS, plus unsupported-device fallback. Select exact older/recent devices in G0. Compare each virtual plate with the measured real serving; proposed scale gate is ±10% plate diameter under good tracking on each supported path. Record model version, device/OS/browser, lighting, table surface, load time and result. Test repeated entry, failed download and native handoff return. A browser model demo alone cannot close this goal.

### G5 Release and verify a restaurant pilot

**Outcome:** a deployable, supportable product with measured acceptance evidence.

**Work:** deploy frontend/API and Neon staging using the existing guide; migrate explicitly, verify import and CORS, deep-link rewrites and public media MIME/HTTPS delivery. Add a server/frontend `/menu/dishes/:id` route or equivalent rewrite when choosing the G3 URL; current hosting only rewrites `/menu` and `/preview`. Store secrets server-side, isolate staging data, prepare backups/restore and rollback. Add production monitoring for API errors, readiness and asset failures. Run journey, authorization, upload, allergen, accessibility and performance checks; perform a link/button sweep. Pilot with restaurant staff and guests before promotion.

**PBIs:** 15, 45–50, 51 plus new OPS-01. **Dependencies:** G0–G4. **Owner:** engineering lead, QA and restaurant approver.

**Exit:** automated checks green with recorded evidence; no critical accessibility/security issues; manual keyboard and screen-reader pass; photo-only/unsupported path usable. Proposed budgets from requirements: first usable menu viewport ≤500KB compressed, initial JS ≤150KB compressed, model target 2–5MB and ceiling 10MB, p75 model-ready ≤8s at 10Mbps/100ms RTT. Measure cold/warm runs, not just bundle size. Use lab LCP ≤2.5s/CLS ≤0.1 as provisional checks; evaluate p75 field LCP/INP/CLS when sufficient traffic exists. Proposed observed pilot gate: ≥90% of participants place within 20 seconds after viewer readiness; record sample size and failures. Rollback and database restore rehearsed; restaurant signs off content and supported-device matrix.

### G6 Extend after the core pilot

**Outcome:** optional features work end to end without weakening the core release.

1. Ship review storage, submission and moderation together (29–31, 42); pending reviews remain private and aggregates use approved records only. Implement Recent/Highest/Lowest first; Most helpful depends on 33 and photos depend on 32. Never show verified badges until 34 has a real mechanism.
2. Complete advanced filter combinations (10), nutrition only with supplied data (23), review photos and helpful votes (32/33), and curated pairings/quiz (35/36).
3. Add printable per-table QR generation (43) and purpose-limited analytics with an explicit consent/retention policy (44). A manually generated valid QR is enough for the core journey.
4. Keep order basket (28) and any custom viewer rewrite outside core scope until separately justified.

**Dependencies:** G5 for rollout; feature-level dependencies are in the reviewed CSV. **Owners:** product, full-stack and restaurant moderator. **Exit:** each enabled feature passes its revised CSV acceptance; disabled features have no misleading production controls.

## Sequence and first work package

Critical path: **G0 → G1 → G2 → G3 → G4 → G5**. Guest UI and staff UI may progress together after the public data contract stabilizes. Measured asset capture starts during G1; phone validation is not deferred until the last day. Reviews form a separate G6 dependency chain.

Start with G0, then a single vertical slice: one approved dish → staff draft/edit → validated publish → public deep link → one approved measured asset → phone preview → return. Expand to the launch subset only once that slice passes. This exposes auth, content and platform risks before building the full admin dashboard or asset catalog.

For each work item record owner, dependencies, acceptance evidence and remaining issues. Mark Done only after the relevant UI, API, persistence, negative cases and deployment path work together. Partial means implementation exists but acceptance is incomplete; Demo is never production completion. No story-point total or completion percentage is inferred from the old CSV.

## Validation from this review

- GitHub `main` and local HEAD match the commit above. The supplied CSV was untracked locally; it was reviewed without altering it.
- `npm.cmd run build` passed, including TypeScript checking. Main app JS is 86.51KB gzip; Preview is 292.38KB gzip and deferred to its route. The build warns about the large preview chunk. This is not a full initial-viewport or phone performance measurement.
- Backend unittest command could not start because the existing environment references a missing interpreter. Current backend results and Alembic execution remain unverified; historical documentation reports 16 passing tests.
- Source review covered public routes, models, repository queries, frontend pages and viewer behavior. No live end-to-end app, Neon deployment, physical phone AR, manual accessibility audit or load test was completed. The shared Fruitelligence browser tab is unrelated and was not treated as this application's runtime.

## Decisions needed during G0

Assign the restaurant approver, launch dishes and 3D asset owner; select exact supported phones; choose staff identity provider and upload storage; confirm pilot participants and the proposed budgets/scale tolerance; accept or revise the core versus extended review scope. These decisions gate implementation, not this review deliverable.
