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

## P1 implemented locally for review

Implemented: explicit typed allergen/preparation/dietary/availability content contract; additive content migration preserving imported unknowns; public serialization; shared validated publisher and negative tests; twelve isolated complete fictional fixtures across seven categories; persistent allergen/preparation display components; and PostgreSQL public-read/scoped-editor policies with non-owner role tests. Existing imported reference records are not silently re-approved or rewritten. Availability remains unknown until confirmed. The staff publishing route will consume the validated publisher in P2; no write endpoint is exposed in this phase.

Local backend results: 23 passed, one PostgreSQL integration test skipped without TEST_POSTGRES_URL. Frontend lint/typecheck/build and six browser tests pass; tests cover nine Unknown statuses, severe-allergy notice, dialog axe checks and the existing guest flow. Screenshots are test artifacts, not production media.

P1 has not been pushed. The new PostgreSQL policy/migration test must execute on hosted CI after the user-approved push; P0 PostgreSQL success does not establish that the new P1 policies pass. Treat P1 as locally reviewed, not PostgreSQL-verified or deployed, until that check succeeds. Runtime non-owner credential provisioning and staff API integration remain explicit P2 deployment prerequisites; current owner credentials bypass RLS, as documented in the security guide.

Approval gate: push P1 only after explicit user approval, fix any hosted verification failures, then begin P2. Do not apply these migrations or replace production credentials merely because a source push was approved.

Live deployments are unchanged by this local baseline work.
