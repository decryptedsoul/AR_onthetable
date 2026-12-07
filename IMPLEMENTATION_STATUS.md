# Phased implementation status

Updated 7 December 2026. Scope: [full plan](./WEBSITE_PHASED_PLAN.md) and [51-PBI traceability](./WEBSITE_PHASE_TRACEABILITY.csv).

## P0 baseline in progress

| PBI | Implemented in this work package | Remaining acceptance |
|---|---|---|
| PBI-01 | Frontend lint command, lockfile-managed development tools, GitHub Actions frontend/backend checks, existing setup retained | First hosted CI run; original Next.js/Tailwind wording remains a proposed amendment, not silently accepted |
| PBI-04 | Automated WCAG contrast checks for six core text/background token pairs; menu axe/overflow baseline across three viewports | Full component/state contrast inventory and manual keyboard/screen-reader audit continue through P8; image-overlay text requires rendered inspection |
| PBI-47 | Isolated browser API fixture, phone/tablet/desktop Playwright journeys, axe baseline, dedicated PostgreSQL integration test and CI database service | Execute PostgreSQL test in CI/dedicated database; extend tests with each new feature through P8 |

P0 is not declared Accepted while these remaining gates are open. RLS, real staff identity, approved production content and future viewer behavior are not claimed by the baseline tests.

### Verified local results

- Frontend lint and TypeScript/production build: passed. The existing deferred viewer-chunk size warning remains; performance qualification belongs to P5/P8.
- Core text/background token contrast: six checks passed.
- Playwright: six tests passed across Chromium phone/tablet/desktop profiles, covering search, favorite reload, modal dismissal, axe WCAG-tagged baseline and document overflow. Viewport simulation does not validate Safari/native AR.
- Backend: 18 tests passed, one PostgreSQL integration test skipped explicitly because TEST_POSTGRES_URL is unset.
- GitHub Actions workflow is written but not pushed or executed remotely in this work package. No RLS or full manual accessibility acceptance is inferred.

## Test isolation and execution

Browser tests create a temporary SQLite database, migrate/import fixtures and launch an API on port 8011 plus Vite on port 5173. They refuse to reuse existing servers and never connect to the live Render service. Favorites are isolated per browser context. Browser failure traces and reports are ignored locally and retained for seven days on CI failures.

PostgreSQL tests require TEST_POSTGRES_URL rather than DATABASE_URL. Use a dedicated disposable test database. The test creates a unique schema, runs migrations/import/idempotence/public API/long-ID checks, exercises downgrade/upgrade on an emptied test catalog, then drops only that generated schema. CI provides PostgreSQL 17. Local absence of a dedicated database is reported as a skip, not a pass.

## Scope defaults and unresolved external inputs

- Retain the deployed React/Vite stack and previously requested fixed navigation during baseline work; original CSV wording is not marked complete. No unrequested framework migration.
- Oxlint supplies frontend linting because the current TypeScript ESLint adapter rejects this repository's TypeScript 7 version. TypeScript still checks application and browser-test/config files during build; no peer-dependency override was used.
- Supabase identity provisioning and staff membership configuration are required before P2. No authentication secret or staff account is invented.
- P1 can implement schema and explicit Unknown semantics independently. Restaurant approval is needed for production recipe/diet/allergen facts; fictional fixtures remain flagged samples.
- A responsible operator must select durable PostgreSQL hosting before the existing free database expires on 6 January 2027. No paid upgrade was made during P0.

## Next phase

P1: typed allergen/preparation/portion/dietary/availability contracts, publication completeness validation, isolated 12-dish fixtures, PostgreSQL policies and negative tests. Preserve the current imported catalog and require explicit restaurant confirmation rather than fill unknown facts with guesses.

Live deployments are unchanged by this local baseline work.
