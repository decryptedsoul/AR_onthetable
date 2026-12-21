# Decision Log

This file records significant planning and implementation decisions and their tradeoffs. A React/FastAPI website prototype exists; actual AR and physical-device validation remain pending.

### Model-only public menu

**Date:** 2026-12-21

For the requested mobile 3D-only experience, we replaced the public intro, catalog and sample preview with a [four-scan menu](./coconut-grove/frontend/src/MenuPage.tsx). One live viewer and rendered thumbnails avoid downloading every GLB at startup. This supersedes the separate public pages and discovery controls; the backend and staff catalog remain intact. Adding a public dish now requires a model, poster and menu entry. No real-world scale or AR placement is implied.

### Begin P3 locally while keeping P2 and owner inputs explicit

**Date:** 2026-12-08

**Status:** User authorized separate P2 and P3 checkpoint pushes on 2026-12-08; no deployment approval inferred

**Files:** [Owner deliverables](./OWNER_DELIVERABLES.md), [Menu query](./coconut-grove/backend/app/menu_query.py), [Filters](./coconut-grove/frontend/src/MenuFilters.tsx)

In the context of the user's request for their deliverables and implementation of the next phase,
facing outstanding P2 provisioning/media work and incomplete restaurant facts,
we documented owner responsibilities and started P3's composable discovery/UI work using explicit unknown semantics and URL state,
to progress independent menu features without falsely closing P2,
accepting deferred ratings/content acceptance and an unresolved confirmed-allergen-absence contract while preserving the user approval gate for pushes.

### Dedicated Free Supabase project for authentication and media

**Date:** 2026-12-07

**Status:** Project provisioned with user authorization; P2 application changes remain local

**Files:** [Project setup](./coconut-grove/SUPABASE_SETUP.md), [Staff workspace](./coconut-grove/frontend/src/StaffPage.tsx), [Staff API](./coconut-grove/backend/app/api/staff.py)

In the context of the user's instruction to create another project and continue the plan,
facing two unrelated inactive Supabase projects and ambiguous existing organization billing,
we created AR on the Table in a separate default-Free organization in Singapore, saved public configuration locally and retained Render for the catalog,
to isolate new identity/media resources without changing other projects or the live app,
accepting separate staff and least-privileged database-role provisioning before P2 can be fully verified.

### Fail closed while P2 staff identity is provisioned

**Date:** 2026-12-07

**Status:** Local authentication foundation implemented; P2 remains in progress

**Files:** [Verifier](./coconut-grove/backend/app/auth.py), [Session endpoint](./coconut-grove/backend/app/api/staff.py), [Membership migration](./coconut-grove/backend/migrations/versions/0006_staff_memberships.py)

In the context of beginning P2 after P1's successful hosted verification,
facing missing Supabase configuration and the need to bind verified identities to restaurant-scoped database roles,
we implemented asymmetric JWKS verification with PyJWT/cryptography and explicit operator-provisioned memberships, rejecting unconfigured access and privileged PostgreSQL runtime principals,
to establish a testable authorization boundary without a public admin fallback,
accepting that real project keys, staff provisioning, dashboard/CRUD/media work and hosted P2 verification are still required.

### Unknown-safe P1 content and isolated demonstration catalog

**Date:** 2026-12-07

**Status:** Pushed with user approval; hosted PostgreSQL and browser checks passed on 430716f

**Files:** [Content contract](./coconut-grove/backend/app/content.py), [Demo fixtures](./coconut-grove/backend/app/seed_demo.py), [Policies and operating constraints](./coconut-grove/backend/CATALOG_SECURITY.md)

In the context of P1's trustworthy-content and published-only database requirements,
facing unconfirmed source data and a production runtime that currently uses owner credentials,
we preserved explicit unknowns, added a shared publication validator and separate fictional restaurant fixtures, and implemented policies for non-owner public/scoped-editor principals,
to prevent fixture data or inferred allergen/availability claims from becoming production facts,
accepting that P2 must provision least-privileged runtime identities and wire every staff publication route before production RLS enforcement is claimed.

### Isolated P0 quality checks without changing the deployed stack

**Date:** 2026-12-07

**Status:** Pushed with user approval; hosted frontend/backend verification passed on 805984e

**Files:** [CI](./.github/workflows/checks.yml), [Browser configuration](./coconut-grove/frontend/playwright.config.ts), [Progress](./IMPLEMENTATION_STATUS.md)

In the context of starting the approved phased implementation,
facing a working TypeScript 7 app without lint/browser CI and a previous SQLite-only deployment defect,
we added Oxlint, Playwright/axe with a temporary local catalog, token contrast checks and a dedicated PostgreSQL CI test,
to establish repeatable evidence without touching live data or forcing incompatible TypeScript ESLint peers,
accepting that framework wording, rendered component audits and PostgreSQL/RLS evidence remain explicit acceptance gates.

### Preserve every original PBI in the full phased delivery plan

**Date:** 2026-12-07

**Status:** Planning deliverables created; scope amendments remain proposed

**Files:** [Phased plan](./WEBSITE_PHASED_PLAN.md), [Traceability](./WEBSITE_PHASE_TRACEABILITY.csv)

In the context of the user's request for a comprehensive phased plan accounting for every CSV PBI,
facing a narrower earlier pilot proposal and dependencies between MVP reviews and later moderation/photos/votes,
we assigned each of the 51 original PBIs exactly one owning phase while preserving original acceptance and separating proposed amendments and extra AR work,
to make scope and cross-phase completion auditable,
accepting a larger delivery scope than the earlier pilot and explicit decision gates for the three Later items.

### Reconcile the backlog against the implemented stack

**Date:** 2026-12-07

**Status:** Review deliverables implemented; proposed release scope requires G0 alignment

**Files:** [Release plan](./FUNCTIONAL_RELEASE_PLAN.md), [Reviewed backlog](./AR_Menu_PBI_Reviewed.csv)

In the context of reviewing the application and 51-item CSV for functional delivery,
facing stale Next.js/Supabase/image-sequence assumptions and missing real-dish AR release gates,
we organized the work around the existing React/FastAPI/Neon/model-viewer foundation and preserved original CSV criteria alongside proposed revisions,
to deliver dependency-based goals without an unnecessary stack rewrite,
accepting explicit product alignment on revised scope and physical restaurant/device validation before completion claims.

---

### Progressive enhancement for mobile table preview

**Date:** 2026-11-06  
**Status:** Accepted for planning; prototype validation pending  
**Files:** [Requirements](./PROJECT_REQUIREMENTS.md), [AR plan](./AR_IMPLEMENTATION_PLAN.md)

In the context of a lightweight, mobile-first restaurant web menu,
facing differing mobile browser AR capabilities,
we decided to plan on-demand model-viewer with WebXR and native viewer fallbacks instead of an initially custom renderer or mandatory native app,
to achieve accessible browsing and practical table preview,
accepting platform-specific interfaces and handoffs until the prototype verifies support.

### Keep complete dish information available outside AR

**Date:** 2026-11-06  
**Status:** Accepted for planning; cross-platform overlay requirement remains open  
**Files:** [Requirements](./PROJECT_REQUIREMENTS.md), [AR plan](./AR_IMPLEMENTATION_PLAN.md)

In the context of ingredients, reviews, preparation time, spice and portion information,
facing native viewers that do not carry the full web interface,
we decided to keep complete information on the dish page and treat in-AR overlays as optional,
to preserve usability across the planned device paths,
accepting that guests may need to exit AR to inspect details and that a mandatory universal overlay would require revisiting the architecture.

### Authored and measured assets per portion

**Date:** 2026-11-06  
**Status:** Accepted for planning; asset-production trial pending  
**Files:** [Requirements](./PROJECT_REQUIREMENTS.md), [AR plan](./AR_IMPLEMENTATION_PLAN.md)

In the context of credible food appearance and serving-size previews,
facing reconstruction quality, loading costs and format differences,
we decided to plan preprocessed, measured and approved GLB/USDZ assets per AR-enabled portion,
to support fast delivery and repeatable scale checks,
accepting manual production and maintenance costs and a photo-only fallback for dishes without approved models.

### Four-color Coconut Grove UI direction

**Date:** 2026-11-06  
**Status:** Proposed palette; user review pending  
**Files:** [Palette guide](./COLOR_PALETTE.md), [Swatches](./palette.svg)

In the context of a mobile menu for Coconut Grove,
facing the need to translate its green/gold visual references into readable interface colors,
we selected deep green, muted gold, warm ivory and charcoal as the proposed four-color palette,
to support recognizable branding and high-contrast menu information,
accepting that gold is restricted on ivory and that these values are UI proposals rather than official brand specifications.

### Buildless interactive website prototype

**Date:** 2026-11-06  
**Status:** Superseded by "React and modular FastAPI foundation"
**Files:** Historical implementation retired; see [current website setup](./coconut-grove/README.md).

In the context of the requested basic Coconut Grove website,
facing missing approved menu records, 3D models and backend services,
we implemented a buildless HTML/CSS/JavaScript menu with sample data, local favorites and explicit planned-feature dialogs,
to provide a lightweight, reviewable mobile experience now,
accepting that AR, live reviews, staff publishing and authoritative restaurant data require later implementation.

### React and modular FastAPI foundation

**Date:** 2026-11-06  
**Status:** Implemented and locally validated; production rollout pending  
**Supersedes:** Buildless interactive website prototype  
**Files:** [Frontend](./coconut-grove/frontend/src/App.tsx), [API](./coconut-grove/backend/app/main.py), [Architecture](./coconut-grove/ARCHITECTURE.md)

In the context of the requested React/FastAPI migration and a future brand platform serving multiple users,
facing the limits of a static prototype and process-local catalog data,
we implemented typed React components and a versioned FastAPI API separated into routes, services and repositories,
with SQLAlchemy, explicit Alembic migrations, SQLite for development and PostgreSQL configuration for production,
to support concurrent guest reads and future identity/publishing modules,
accepting a build/server setup and deferring authentication, moderation and production capacity claims until implemented and tested.

### Editorial refinement with mobile usability first

**Date:** 2026-11-06  
**Status:** Implemented and browser-validated  
**Files:** [Styles](./coconut-grove/frontend/src/design.css), [Navigation](./coconut-grove/frontend/src/Layout.tsx), [Review](./coconut-grove/DESIGN_REVIEW.md)

In the context of the requested three-skill design review,
facing conflicting visual prescriptions and small mobile controls,
we kept the established palette and editorial split while adding self-hosted type, 44px controls, mobile navigation and loading skeletons,
to improve the existing restaurant menu without replacing its identity,
accepting a small font payload and a deferred optional GSAP chunk that is skipped on initial reduced-motion preference.

### Independent pages, sourced catalog and isolated preview

**Date:** 2026-11-06  
**Status:** Implemented; native phone AR validation pending  
**Supersedes:** Single scrolling-page composition and sample-only public catalog; optional GSAP enhancement  
**Files:** [Routes](./coconut-grove/frontend/src/App.tsx), [Reference importer](./coconut-grove/backend/app/import_menu.py), [Page notes](./coconut-grove/PAGE_UPDATE.md)

In the context of the requested Intro, Menu and Preview pages with fixed navigation,
facing a long scrolling composition, unavailable restaurant dish assets and unconfirmed menu metadata,
we chose independent React Router URLs with explicit FastAPI entry points, a provenance-tracked public menu reference, nullable unknown facts, and a lazy-loaded model-viewer sample,
to provide distinct mobile browsing tasks and a working preview without fabricating restaurant servings,
accepting third-party reference prices, a deferred 3D payload, a labeled visit-film placeholder, and the need for approved dish models and physical-device AR testing.
The fixed navbar is explicitly requested by the user; page sections are no longer cross-page scroll targets. Unused scroll animations were removed. Existing sourced catalog edits are preserved by the explicit importer.

### Vercel frontend/API projects with Neon PostgreSQL

**Date:** 2026-11-07  
**Status:** Prepared and locally tested; cloud deployment pending  
**Files:** [Deployment guide](./coconut-grove/DEPLOYMENT_VERCEL_NEON.md), [Database engine](./coconut-grove/backend/app/database.py), [Settings](./coconut-grove/backend/app/config.py)

In the context of the user's Vercel and Neon prototype deployment,
facing separate React/Python runtimes and serverless filesystem and connection-lifecycle constraints,
we chose two Vercel project roots with explicit route configuration, PostgreSQL-required settings on Vercel, psycopg 3 URL normalization, and NullPool against Neon's pooled endpoint,
to retain the existing application architecture while releasing database client connections after requests,
accepting separate environment/CORS setup and explicit migration/import steps before deployment.
Local SQLite and traditional server pooling remain available. Sixteen backend tests, the frontend production build and Alembic schema check pass; no actual Neon connection or Vercel deployment is claimed.

### Prepare Vercel frontend with Render API hosting

**Date:** 2026-12-07

**Status:** Locally validated; cloud deployment and PostgreSQL connection unverified

**Files:** [Blueprint](./render.yaml), [Deployment guide](./coconut-grove/DEPLOYMENT_VERCEL_RENDER.md), [Settings](./coconut-grove/backend/app/config.py)

In the context of the user's request to debug backend tests and check Vercel frontend/Render backend hosting,
facing a nonportable virtual environment and no Render configuration,
we repaired the ignored environment with the available Python 3.13.17 and prepared a Render API Blueprint with PostgreSQL required and explicit migration/import steps,
to preserve persistent data and the existing frontend/API contract,
accepting manual release coordination and authenticated dashboard access for hosted validation.
The previous two-Vercel-project configuration remains an alternative; Render uses standard server pooling rather than Vercel serverless NullPool. All 17 backend tests, pip dependency checks, Alembic schema check and frontend build pass locally.
