# Phased implementation status

Updated 7 December 2026. Scope: [full plan](./WEBSITE_PHASED_PLAN.md) and [51-PBI traceability](./WEBSITE_PHASE_TRACEABILITY.csv).

## Approval and push workflow

The user authorized P0 push on 7 December 2026. For subsequent phases: implement and test, provide a phase completion report, wait for explicit user approval, then push that phase and begin the next. No scheduled/background automation and no automatic production deployments are part of this loop.

## P0 verified and pushed

Commit: [805984e](https://github.com/decryptedsoul/AR_onthetable/commit/805984e829b416c729826f30a0b7aa9b5e847abe), on deploy/ar-onthetable-render.

Hosted verification: [Application checks run 1](https://github.com/decryptedsoul/AR_onthetable/actions/runs/47823109754). Both backend and frontend jobs passed, including the dedicated PostgreSQL test, frontend lint/build, six token checks and six browser tests. Original framework/navigation wording remains a scope question, not a reason to block independent P1 work.

| PBI | Implemented in this work package | Remaining acceptance |
|---|---|---|
| PBI-01 | Frontend lint command, lockfile-managed development tools, passing hosted frontend/backend CI, existing setup retained | Original Next.js/Tailwind wording remains a proposed amendment, not silently accepted |
| PBI-04 | Automated WCAG contrast checks for six core text/background token pairs; menu axe/overflow baseline across three viewports | Full component/state contrast inventory and manual keyboard/screen-reader audit continue through P8; image-overlay text requires rendered inspection |
| PBI-47 | Isolated browser API fixture, phone/tablet/desktop Playwright journeys, axe baseline, passing dedicated PostgreSQL CI test | Extend tests with each new feature through P8 |

P0 is not declared Accepted while these remaining gates are open. RLS, real staff identity, approved production content and future viewer behavior are not claimed by the baseline tests.

### Verified local results

- Frontend lint and TypeScript/production build: passed. The existing deferred viewer-chunk size warning remains; performance qualification belongs to P5/P8.
- Core text/background token contrast: six checks passed.
- Playwright: six tests passed across Chromium phone/tablet/desktop profiles, covering search, favorite reload, modal dismissal, axe WCAG-tagged baseline and document overflow. Viewport simulation does not validate Safari/native AR.
- Backend: 18 tests passed, one PostgreSQL integration test skipped explicitly because TEST_POSTGRES_URL is unset.
- GitHub Actions backend and frontend jobs passed on P0 commit 805984e. No RLS or full manual accessibility acceptance is inferred.

## Test isolation and execution

Browser tests create a temporary SQLite database, migrate/import fixtures and launch an API on port 8011 plus Vite on port 5173. They refuse to reuse existing servers and never connect to the live Render service. Favorites are isolated per browser context. Browser failure traces and reports are ignored locally and retained for seven days on CI failures.

PostgreSQL tests require TEST_POSTGRES_URL rather than DATABASE_URL. Use a dedicated disposable test database. The test creates a unique schema, runs migrations/import/idempotence/public API/long-ID checks, exercises downgrade/upgrade on an emptied test catalog, then drops only that generated schema. CI provides PostgreSQL 17. Local absence of a dedicated database is reported as a skip, not a pass.

## Scope defaults and unresolved external inputs

- Retain the deployed React/Vite stack and previously requested fixed navigation during baseline work; original CSV wording is not marked complete. No unrequested framework migration.
- Oxlint supplies frontend linting because the current TypeScript ESLint adapter rejects this repository's TypeScript 7 version. TypeScript still checks application and browser-test/config files during build; no peer-dependency override was used.
- Supabase identity provisioning and staff membership configuration are required before P2. No authentication secret or staff account is invented.
- P1 can implement schema and explicit Unknown semantics independently. Restaurant approval is needed for production recipe/diet/allergen facts; fictional fixtures remain flagged samples.
- A responsible operator must select durable PostgreSQL hosting before the existing free database expires on 6 January 2027. No paid upgrade was made during P0.

## P1 approved pushed and verified

Implemented: explicit typed allergen/preparation/dietary/availability content contract; additive content migration preserving imported unknowns; public serialization; shared validated publisher and negative tests; twelve isolated complete fictional fixtures across seven categories; persistent allergen/preparation display components; and PostgreSQL public-read/scoped-editor policies with non-owner role tests. Existing imported reference records are not silently re-approved or rewritten. Availability remains unknown until confirmed. The staff publishing route will consume the validated publisher in P2; no write endpoint is exposed in this phase.

Local backend results: 23 passed, one PostgreSQL integration test skipped without TEST_POSTGRES_URL. Frontend lint/typecheck/build and six browser tests pass; tests cover nine Unknown statuses, severe-allergy notice, dialog axe checks and the existing guest flow. Screenshots are test artifacts, not production media.

User approved the P1 push. Commit [430716f](https://github.com/decryptedsoul/AR_onthetable/commit/430716f8c463af8733d0bd6399353d148437abbf) is on deploy/ar-onthetable-render. [Hosted run 2](https://github.com/decryptedsoul/AR_onthetable/actions/runs/47826214270) passed both backend and frontend jobs, including actual PostgreSQL policy/migration/non-owner role checks and browser tests. Production migrations and runtime credentials remain unchanged; source-level policy verification is not a claim of deployed RLS enforcement.

## P2 in progress locally

Implemented locally: asymmetric Supabase JWT signature/issuer/audience/expiry verification, operator-provisioned active memberships, protected staff sessions, settings/category/dish draft CRUD, publish/unpublish, availability changes, soft deletion and transactional audit records. A lazy-loaded /staff workspace provides official-client sign-in, settings/category operations and a single-portion draft editor with nine allergen declarations. Existing multi-portion dishes are guarded rather than overwritten. Staff access fails closed if identity configuration is missing and rejects privileged PostgreSQL runtime credentials.

Validation: 29 local backend tests passed; one PostgreSQL integration test skipped without a dedicated local test database. Tests cover cryptographic/session rejection, scoped memberships, settings permissions, draft/publication/availability/archive lifecycle, missing content and audit records. Nine browser tests pass across phone/tablet/desktop, including accessible staff sign-in and invalid-login rejection against a fictional auth origin. Lint, TypeScript build and dependency checks pass. The authenticated staff editor and new P2 PostgreSQL migrations have not yet received hosted end-to-end verification.

Supabase provisioning: user authorized a dedicated project; AR on the Table is ACTIVE_HEALTHY in Singapore under its own default-Free organization. Reference muajkmigwrkuszbsxjvn. Public connection settings are saved only in ignored local environment files; public ES256 signing keys were checked. Existing Supabase projects and the Render catalog were not changed. See [project setup](./coconut-grove/SUPABASE_SETUP.md).

Remaining P2 work: multi-portion editor and draft preview, category rename UI, media upload/validation/approval and storage policies, administrator identity/membership and non-owner runtime-role provisioning, real login verification, freshness evidence and hosted PostgreSQL checks. The intended initial administrator email has been requested; no invitation email was sent or membership assigned. No service-role key or password belongs in chat or frontend configuration.

Source checkpoint: on 8 December 2026 the user explicitly requested pushing the phases one by one. P2 checkpoint [56df0d5](https://github.com/decryptedsoul/AR_onthetable/commit/56df0d5ea0f975ea7ab9e0ef3eec1cb244f10900) was pushed first on deploy/ar-onthetable-render after standalone snapshot tests. [P2 hosted verification](https://github.com/decryptedsoul/AR_onthetable/actions/runs/48001648954) passed before the P3 push, including actual PostgreSQL and browser checks. P2 remains incomplete against its full acceptance criteria. No production deployment was requested or performed.

## Owner deliverables and P3 local work

The [owner checklist](./OWNER_DELIVERABLES.md) separates business/content/assets/human acceptance from engineering responsibilities, with immediate and phase-specific inputs. Administrator identity, approved launch content, photo rights, scope decisions and durable hosting selection remain owner inputs; secrets are not requested in chat.

P3 started at the user's request: bounded composable API filters for dietary labels, same-portion price ranges, spice, preparation time, confirmed availability, restaurant-selected bestseller and allergen declarations; URL-preserved controls/active chips/reset; dish photos when supplied; explicit availability/allergen uncertainty; portion price ranges, declared diet/merchandising labels and optional supplied nutrition. Missing facts do not become positive matches or fake ratings.

The current three-state allergen vocabulary has no confirmed-absence status. Exclusion therefore returns no certified matches by default; an explicit include-unknown option returns only unknown/missing declarations and keeps warnings visible, while known Contains/May contain records remain excluded. A restaurant-approved absence representation requires an explicit contract decision before any allergen-free claim is possible.

P3 remains partial: review ratings await P6, real content/photographs await restaurant approval, and full category/filter acceptance and hosted PostgreSQL evidence are still tracked. The user authorized a separate P3 checkpoint push after P2 verification; a source push does not close these acceptance gaps. No live database or deployment change was made.

Latest local verification on 8 December 2026: 34 backend tests passed; one PostgreSQL integration test skipped without TEST_POSTGRES_URL. All 12 browser tests passed across phone/tablet/desktop, including decimal currency conversion, filter combinations, URL/reload/reset behavior, unknown-allergen handling, axe and overflow checks. Frontend lint and TypeScript/production build pass. New PostgreSQL JSON-filter coverage is written but not executed locally or on hosted CI. The deferred 3D chunk warning remains unchanged.

Live deployments are unchanged by this local baseline work.
