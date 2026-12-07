# AR on the Table phased website delivery plan

**Baseline:** 7 December 2026. **Status:** proposed delivery plan, not a claim of implementation completion.

## Product outcome and scope

Deliver a restaurant-operable mobile website: guests scan a QR without login, browse accurate dishes, filter preferences and allergens, inspect complete information and interactive previews, read and submit moderated reviews, and return without losing context. Staff maintain settings, content, availability, media and moderation. Subsequent capabilities include recommendations, analytics and explicitly gated ordering and diner verification.

The [original CSV](./AR_Menu_PBI_Backlog.csv) is the scope baseline: **51 PBIs across eight epics, comprising 36 Must/MVP, 12 Should/Release 2 and three Could/Later items.** Each has exactly one owning phase below. The [traceability CSV](./WEBSITE_PHASE_TRACEABILITY.csv) preserves original acceptance, priority, release and status alongside planned work and dependencies.

This is the comprehensive plan requested after the earlier [functional release review](./FUNCTIONAL_RELEASE_PLAN.md), which proposed a narrower pilot. Use this plan for the full proposed sequence; do not silently adopt that review's deferrals of original Must requirements. Every original acceptance criterion is reproduced in the phase tables.

### Existing foundation

The preceding deployment work established a [Vercel frontend](https://ar-onthetable.vercel.app) and [Render API](https://ar-onthetable-api.onrender.com/docs) serving 166 reference dishes. React/TypeScript/Vite, FastAPI, SQLAlchemy/Alembic and PostgreSQL are implemented. Eighteen backend tests passed after the PostgreSQL identifier fix. Search, categories, favorites, retry states and an avocado model demonstration exist. These are prior-session observations, not a fresh runtime audit for this planning task.

Restaurant-approved ingredients/allergens/portions, staff publishing, persistent reviews, full filtering and real-dish previews remain unfinished. A deployed prototype does not close those PBIs. The deployed source is on branch deploy/ar-onthetable-render; main was not updated.

**Immediate infrastructure dependency:** the free Render PostgreSQL database expires on **6 January 2027**. Assign ownership and arrange durable replacement/upgrade with tested export/restore in P0; execute before expiry regardless of roadmap progress. Do not wait for P8.

## Scope reconciliation rules

| Issue | Binding baseline and proposed treatment |
|---|---|
| PBI-01 framework | CSV names Next.js/Tailwind; current implementation is React/Vite. Recommend reuse, but record an approved amendment before declaring original wording met. If literal framework choice is mandatory, include migration and deployment parity in P0 and re-estimate. |
| PBI-02/37/48 security | Plan actual PostgreSQL RLS, not only repository filters. Use least-privileged non-owner runtime roles and transaction-local identity/restaurant context. PBI-37 specifies Supabase Auth; verify its tokens in FastAPI unless a replacement is explicitly approved. Render PostgreSQL need not move merely to use Supabase identity. |
| PBI-03 sample catalog | Deliver 12 complete named fixtures flagged is_sample, isolated from production. The CSV does not name them: the content owner supplies or agrees the list. Never fabricate production recipes or allergen claims. |
| PBI-06/26 navigation | Provide a seven-category acceptance fixture without deleting existing production categories. Reconcile floating navigation wording with the previously requested fixed navbar. Neither variance counts as Done automatically. |
| PBI-14/18/40 sequences | Plan ordered image-sequence support as requested, including uploads. Existing model-viewer GLB does not satisfy this acceptance. Any replacement with GLB-only viewing needs explicit amendment. |
| PBI-19 renderer | Later GLB work remains accounted for. Existing model-viewer may satisfy the capability but not literal Three.js/R3F wording; evaluate and record the decision in P9. |
| PBI-29/30 review dependencies | Read/rating items are MVP but depend on later submission/moderation/photos/votes. Build the entire chain in P6. A list without working photos or most-helpful sorting does not close PBI-30. |
| PBI-07/10/20 ratings | Implement contracts/UI in P3, then integrate approved review aggregates after P6. Keep these PBIs Partial until rating acceptance passes. |
| PBI-12/27/51 operational features | Preserve original Release 2 labels but schedule availability/favorites early; establish minimum freshness in P2 and complete cache design in P7. |
| PBI-28/34 | Explicitly deferred in source. Keep decision gates and later work, rather than inventing a basket or verified badge to claim completion. |

A scope amendment must name original criterion, replacement, rationale, approver and new acceptance evidence. Until approved, original acceptance remains binding. “Accounted for” means owned and sequenced; it does not mean delivered.

## Phases milestones and effort

| Phase | Outcome | Owning PBIs | Preliminary developer effort |
|---|---|---|---|
| P0 | Reproducible baseline, design and CI | 01, 04, 47 | 3–5 days |
| P1 | Trustworthy schema, facts and publication rules | 02, 03, 21, 22, 39 | 5–8 days |
| P2 | Staff operations and validated media | 05, 37, 38, 40, 41 | 8–12 days |
| P3 | Complete menu discovery and dish facts | 06–12, 20, 23 | 7–10 days |
| P4 | Home, deep links, favorites and table QR | 13, 24–27, 43 | 5–8 days |
| P5 | Accessible sequence 360 with fallback | 14–18 | 7–12 days |
| P6 | Reviews, photos, votes and moderation | 29–33, 42 | 8–12 days |
| P7 | Recommendations, analytics and freshness | 35, 36, 44, 51 | 6–10 days |
| P8 | Full release qualification and operations | 45, 46, 48–50 | 5–8 days |
| P9 | Gated GLB, ordering and diner verification | 19, 28, 34 | 2–4 days discovery; implementation scoped separately |

P0–P8 totals **54–85 developer-days**, a directional planning assumption, not a quotation or delivery promise. It excludes major framework migration, restaurant approval delays, photography/3D production, separately scoped real-dish AR and additional QA/content effort. Re-estimate after P0 and the first vertical slice. One developer largely serializes work; two can overlap staff and public features after contracts stabilize. No staffing or deadline has been supplied.

### Milestones

1. **M0 baseline:** P0 exit and stack/auth/content/device decisions recorded.
2. **M1 operable catalog pilot:** P1–P4, incremental security gates and approved photo content. This is not full CSV MVP completion.
3. **M2 preview pilot:** P5 with approved sequences, keyboard support and measured loading/fallback behavior.
4. **M3 complete website:** P6/P7 integration and P8 release gates. All 36 Must and 12 Should items meet original criteria or individually approved amendments; no silently deferred Musts.
5. **M4 gated expansion:** P9 decisions and separately authorized delivery. Deferred items remain visible and are never counted Done.

### Dependencies and overlap

Main guest path: P0 → P1 → P2 → P3 → P4 → P5 → P8. Reviews can start once P1 contracts and P2 identity/moderation permissions exist; P6 results feed P3 rating-dependent fields and P7 analytics. Quiz/pairings depend on P3 filter truth and P2 content operations. Capture/media preparation starts in P1/P2, not at the end.

Security, accessibility and tests run in every phase. PBI-48 dependencies mean the relevant control must exist before exposing a feature, not that development waits for P8's final sign-off. PBI-47 owns infrastructure in P0 but remains open until P8 coverage is complete. Foundational schema/auth/aggregate contracts can be built before the owning feature's UI; phase ownership is an accountability boundary, not a prohibition on prerequisite work.

## Phase work packages

Each table below reproduces original CSV acceptance and adds concrete work. An owning phase can pass a limited intermediate demonstration while a named cross-phase acceptance dependency keeps its PBI Partial.

### P0 Baseline design and delivery contracts

**Owner:** Engineering lead and restaurant/product owner

**Entry:** Existing repository and backlog available.

**Workstreams:** Agree framework/navigation variances, fixture names, nine-allergen vocabulary, device matrix and content owner. Inventory shared components. Add lint and CI, backend/TypeScript builds, PostgreSQL migration tests and browser test harness. Assign durable database ownership and expiry deadline now.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-01 | Project scaffold (Next.js, TypeScript, Tailwind, lint, CI) (Must, MVP) | Runs from README steps; .env.example included | Retain the current TypeScript application scaffold; fill lint and CI gaps; record whether Next.js/Tailwind wording is amended or a migration is required before declaring original scope complete. Dependencies: None. |
| PBI-04 | Design tokens and base components (Must, MVP) | Palette, serif/sans type, cards, skeleton loaders; text contrast >= 4.5:1 | Inventory the existing palette typography cards skeletons and form states; complete shared tokens and verify contrast of every text/state combination. Dependencies: PBI-01. |
| PBI-47 | Automated tests (Must, MVP) | Playwright on phone/tablet/desktop viewports; viewer interaction tests; unit tests for filter and allergen logic | Start CI with existing backend suite and PostgreSQL integration; extend through every phase with filter/allergen units Playwright viewport journeys and viewer interactions; final completion at P8. Dependencies: PBI-01. |

**Exit gate:** Fresh setup works; baseline build/test/lint gates run in CI; data/auth contracts and scope changes are recorded. No inherited implementation is assumed complete merely because it exists.

**Demonstration:** A teammate boots a fresh checkout; CI creates a PostgreSQL schema and runs one public-read journey.

### P1 Trustworthy content schema and publication validation

**Owner:** Backend engineer and restaurant content approver

**Entry:** P0 contracts agreed.

**Workstreams:** Extend schema for ingredients, diets, explicit allergens, portion quantities, availability, prep/spice, media lifecycle and publication approvals. Separate draft/published/deleted from available/sold-out. Use PostgreSQL RLS with non-owner runtime roles and trusted transaction-local restaurant/user context; test pool reuse cannot leak context. Build reusable allergen/prep/spice display components for P3. Produce isolated 12-dish demo fixtures and an approved production content checklist.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-02 | Database schema + RLS (Must, MVP) | Migrations run clean; public reads published dishes only; writes admin-only | Extend Alembic schema for availability allergens diets media review lifecycle and tenant scope; enforce published-only public reads and PostgreSQL RLS using separate least-privileged runtime roles. Dependencies: PBI-01. |
| PBI-03 | Seed 12 sample dishes (Must, MVP) | All 12 named dishes with price, ingredients, prep time, spice, diet, allergens; all flagged is_sample | Create exactly 12 named complete demo fixtures flagged is_sample; obtain the intended names or agree a fixture list; keep them separate from restaurant-approved production records. Dependencies: PBI-02. |
| PBI-21 | Allergen panel (Must, MVP) | Nine configurable allergens with icon + text; Contains / May contain / Unknown; severe-allergy staff-confirmation notice always visible | Define nine configurable allergens with icon/text and Contains/May contain/Unknown status; maintain a visible severe-allergy staff-confirmation notice. Dependencies: PBI-02. |
| PBI-22 | Prep time and spice level (Must, MVP) | Clock icon + range; spice 0-5 with icon + text label | Store preparation range and spice 0-5 with text labels; include preparation scope/update time and permit unknown instead of fabricated estimates. Dependencies: PBI-02. |
| PBI-39 | Allergen completeness gate (Must, MVP) | Cannot publish unless every allergen has an explicit status | Enforce the completeness gate server-side for every publication path; every configured allergen needs an explicit status and missing mandatory content blocks publication. Dependencies: PBI-02;PBI-21. |

**Exit gate:** Fixtures contain every required field and are clearly samples. Missing mandatory facts or allergen states block publication on every path. Unknown never means absent. Published-only read and role/tenant-denial tests pass on actual PostgreSQL, including long dish and portion identifiers.

**Demonstration:** Attempt to publish incomplete allergens, then a complete dish; anonymous reads cannot see the draft.

### P2 Staff authoring settings and validated media

**Owner:** Full-stack engineer with security reviewer

**Entry:** P1 schema and selected Supabase identity configuration.

**Workstreams:** Validate Supabase session tokens server-side including issuer audience signature expiry; enforce scoped roles at API and database. Build settings/category/dish CRUD preview publish/unpublish availability audit and soft delete. Store pending media privately and approved media under versioned URLs. Validate file signatures bytes dimensions GLB structure and ordered sequence manifests. Constrain image processing and upload storage; never expose credentials in frontend builds.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-05 | Restaurant settings (Must, MVP) | Name, logo, hours, currency (default PKR) editable | Build scoped settings API and admin form for name logo hours and PKR-default currency; validate and preview changes. Dependencies: PBI-37;PBI-38. |
| PBI-37 | Admin auth and authorization (Must, MVP) | Supabase Auth; protected routes; RLS enforced server-side | Integrate Supabase Auth as specified unless formally amended; validate identity server-side in FastAPI and enforce scoped staff roles plus database RLS. Dependencies: PBI-02. |
| PBI-38 | Dish and category CRUD (Must, MVP) | Create/edit/soft-delete; draft vs published; validation | Build dish/category draft CRUD validation preview publish/unpublish and soft delete with audit history and reference integrity. Dependencies: PBI-02;PBI-37;PBI-39. |
| PBI-40 | Media upload (Must, MVP) | Photos, GLB and batch image sequence; type/size validation; WebP compression; frame-order check | Build photo GLB and ordered batch-sequence uploads with signature/size validation WebP conversion frame-count/order checks private approval workflow and versioned object-storage delivery. Dependencies: PBI-37;PBI-02. |
| PBI-41 | Availability toggle (Must, MVP) | Change reaches the public menu within the agreed window | Add separate availability mutation; preserve draft/publication state and verify propagation to a second guest within the agreed freshness window. Dependencies: PBI-38. |

**Exit gate:** Staff operate the catalog without editing JSON/database rows. Guest/cross-tenant writes expired sessions and invalid uploads fail. Allergen validation cannot be bypassed through alternate endpoints. Availability reaches a second guest within proposed 60 seconds. Unpublish/soft-delete behavior and actor/time are auditable.

**Demonstration:** Staff edit a price, upload a sequence, reject invalid media, publish and toggle sold-out; another browser reflects the change.

### P3 Menu discovery cards filters and dish facts

**Owner:** Frontend/API engineer and QA

**Entry:** P1 public contract and P2 approved data.

**Workstreams:** Complete real thumbnails descriptions ingredient chips serving quantity prices diet/merchandising badges allergens prep/spice and optional estimated nutrition. Define combinable filter/query semantics, stable sorting/pagination and URL state. Dietary claims require restaurant approval. Numeric nulls are handled explicitly. Implement all specified filter dimensions, including rating integration contract for P6; do not infer halal or allergen safety from names.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-06 | Category tabs (Must, MVP) | 7 categories; horizontal scroll on mobile; keyboard operable | Implement horizontal keyboard-operable category controls; provide the required seven-category fixture without silently discarding the existing catalog categories. Dependencies: PBI-04;PBI-38. |
| PBI-07 | Dish card (Must, MVP) | Thumbnail, name, description, price, rating, prep time, spice, diet badges, Bestseller/Chef's Special, View in 360 button | Render thumbnails descriptions approved badges and factual metadata; wire View in 360 to the selected dish; add live rating fields after P6. Dependencies: PBI-04;PBI-20;PBI-22. |
| PBI-08 | Menu loading, empty and error states (Must, MVP) | Skeleton while loading; empty state; error with retry | Exercise skeleton loading empty result failed request retry and filter changes without stale results or duplicate announcements. Dependencies: PBI-04. |
| PBI-09 | Search (Must, MVP) | Real-time, debounced; matches name, ingredient and description | Retain debounced search across names ingredients descriptions; align counts pagination and cancellation with all active filters. Dependencies: PBI-02;PBI-08. |
| PBI-10 | Dietary and range filters (Must, MVP) | Combinable: vegetarian, vegan, halal, gluten-free, dairy-free, spice, price, prep time, rating, bestseller; active-filter chips; clear all | Implement all listed dietary and numeric filters with combinable API semantics chips clear-all and URL state; complete rating filter integration after P6. Dependencies: PBI-02;PBI-21;PBI-22. |
| PBI-11 | Allergen exclusion filter (Must, MVP) | Tri-state logic (Contains / May contain / Unknown); unknown-allergen dishes flagged, never shown as safe | Implement exclusion using explicit allergen states; unknown records are excluded or clearly segregated and never described as safe. Dependencies: PBI-21;PBI-39. |
| PBI-12 | Sold-out display (Should, Release 2) | Sold-out dishes visible but clearly marked | Show sold-out status on cards details and pairings while keeping the public record visible; do not confuse sold-out with unpublished. Dependencies: PBI-41. |
| PBI-20 | Dish info and ingredient chips (Must, MVP) | Name, description, price, serving size, rating/count, availability; ingredients as chips | Render complete price serving size description ingredient chips availability and rating/count contract; real ratings complete after P6 and unknown values remain explicit. Dependencies: PBI-02;PBI-03. |
| PBI-23 | Nutrition (Should, Release 2) | Calories, protein, carbs, fat, serving size; labelled estimate; hidden if absent | Support calories protein carbs fat and serving basis; label estimates and omit nutrition when absent. Dependencies: PBI-02;PBI-38. |

**Exit gate:** All non-rating criteria pass; unknown allergens cannot be labelled safe; conflicting filters show no-match; sold-out stays visible. Rating-related portions of PBI-07/10/20 remain Partial until P6, and therefore this phase is not proof of complete acceptance for those items.

**Demonstration:** Search an ingredient; combine diet/allergen/category/price/time/spice filters; inspect facts; clear filters and retry a failed API request.

### P4 Homepage navigation favorites and table QR

**Owner:** Frontend engineer and restaurant content owner

**Entry:** P3 guest cards/details and public origin available.

**Workstreams:** Complete approved logo/static hero/headline/CTAs/hours/popular/chef picks. Implement dish/portion URLs, mobile fullscreen detail and browser Back with preserved category/search/filter/table/page/scroll. Retain local favorites and long IDs with denied-storage fallback. Validate table context and build protected printable PNG/SVG QR generation. Update Vercel deep-route rewrites and server routing when routes are added.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-13 | Dish detail route/modal (Must, MVP) | Deep-linkable URL; full-screen on mobile; back button closes | Add dish/portion deep links responsive full-screen mobile details browser Back and restoration of category search table pagination and scroll state. Dependencies: PBI-20. |
| PBI-24 | Lean homepage (Must, MVP) | Logo, headline, subheading, both CTAs, popular, chef picks, hours; static hero | Complete static homepage hero logo headline subheading both CTAs hours popular dishes and chef picks using approved content. Dependencies: PBI-05;PBI-07. |
| PBI-25 | QR deep link and table parameter (Must, MVP) | /menu?table=12 opens menu and shows table number; invalid value ignored safely; no login needed | Validate table parameter at public entry; display and retain valid table context; ignore invalid input safely without requiring login. Dependencies: PBI-13. |
| PBI-26 | Floating navigation (Must, MVP) | Menu and Favorites; large touch targets | Provide large-target Menu/Favorites navigation; explicitly reconcile floating navigation wording with the previously requested fixed navbar. Dependencies: PBI-04;PBI-27. |
| PBI-27 | Favorites (Should, Release 2) | Stored on device; survives reload; no account | Retain device-local favorites; test reload persistence saved-only view long dish IDs capacity and denied-storage fallback. Dependencies: PBI-07. |
| PBI-43 | Table QR generator (Should, Release 2) | Per-table QR as printable PNG/SVG | Generate printable PNG/SVG table QR codes using a validated public deployment origin; test scan readability and exact table destination. Dependencies: PBI-25;PBI-37. |

**Exit gate:** Valid QR opens exact public table context without login; invalid context is ignored safely. Refresh/deep link/browser Back/favorite reload behavior passes phone/tablet/desktop checks. Navigation scope variance is resolved. Codes scan reliably and contain only approved public destinations.

**Demonstration:** Scan table 12, filter, share/reload a dish, save it and return with browser Back to the original menu state.

### P5 Accessible image sequence preview and fallback

**Owner:** Frontend/media engineer and asset operator

**Entry:** P2 valid manifests and P4 selected-dish route; representative sequences ready.

**Workstreams:** Build idle/loading/ready/error/fallback/disposed lifecycle with sequence adapter, low-resolution first frame and ordered on-demand loading. Bound decoded memory, cancel obsolete loads and release resources on close/switch. Support drag/swipe plus arrow-key/button alternatives, zoom/reset/fullscreen and explicit auto-rotate. Honor reduced motion, visibility changes and normal scrolling. Exercise corrupt/missing frames, repeated switching, offline/slow network and static gallery fallback.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-14 | Image-sequence 360 viewer (Must, MVP) | Drag/swipe rotation; zoom; auto-rotate toggle; reset; fullscreen; 'Drag to rotate - Pinch to zoom' hint | Implement ordered image-sequence viewer with drag/swipe zoom optional auto-rotate reset fullscreen and gesture hint; current avocado GLB does not satisfy this item. Dependencies: PBI-13;PBI-18;PBI-40. |
| PBI-15 | Progressive loading and performance budget (Must, MVP) | Assets load only on open; low-res first frame shown quickly; agreed byte/time budget met on throttled 4G | Load only opened-dish assets; show low-resolution first frame; cancel stale loads and meet named byte/time targets on defined throttled 4G. Dependencies: PBI-14. |
| PBI-16 | Viewer accessibility (Must, MVP) | Button and arrow-key controls as drag alternative; reduced-motion disables auto-rotate; ARIA labels | Add labelled buttons and arrow-key equivalents for rotation/zoom/reset; disable auto-rotate for reduced motion and test focus/fullscreen escape. Dependencies: PBI-14. |
| PBI-17 | No-WebGL / no-sequence fallback (Must, MVP) | Static photo gallery; all dish info still usable | Provide approved static photo gallery whenever sequence WebGL or asset loading fails; complete dish information remains independent of viewer success. Dependencies: PBI-13;PBI-40. |
| PBI-18 | Asset-loader abstraction (Must, MVP) | One interface supports image sequence now and GLB later; demo assets clearly labelled | Implement a small typed asset manifest/loader interface for image sequences and later GLB; include ordered frames poster version status and explicit demo labels. Dependencies: PBI-02;PBI-40. |

**Exit gate:** All original PBI-14–18 criteria pass with labelled demo assets and at least one approved restaurant sequence. No whole-catalog preloading. Transfer/model or sequence budgets and first-frame timings measured on defined throttled 4G. Photos and full facts work when viewer fails. The avocado GLB does not count as sequence acceptance.

**Demonstration:** Rotate by touch/keyboard, zoom/reset/fullscreen, change reduced-motion preference, break an asset and recover without losing details.

### P6 Persistent reviews photos votes and moderation

**Owner:** Full-stack engineer and designated restaurant moderator

**Entry:** P1 review contract and P2 identity/private media; anti-abuse controls before public submission.

**Workstreams:** Build moderation state and protected queue first, followed by persisted subratings/text submission, approved read summaries/list, photos and helpful voting. Agree overall-rating formula versus taste/presentation/portion/value dimensions. Keep pending text/media private; deletion/rejection invalidates caches and recomputes aggregates. Use stable paginated sort ties, deduplicate device/session votes and enforce rate limits/captcha as appropriate. Replace local-only review demo in production.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-29 | Rating summary (Must, MVP) | Average, count, distribution chart with text values | Compute approved-only rating averages counts and distribution with textual chart values; define zero-review state and overall versus subrating aggregation. Dependencies: PBI-02;PBI-42. |
| PBI-30 | Review list and sorting (Must, MVP) | Recent, highest, lowest, most helpful; name, text, date, photos | Build paginated approved review list with name text date photos and recent/highest/lowest/most-helpful sorts; complete only when photo/vote dependencies work. Dependencies: PBI-29;PBI-32;PBI-33. |
| PBI-31 | Submit review (Should, Release 2) | Taste, presentation, portion, value ratings plus text; validation; rate limit/captcha; pending until approved | Persist taste presentation portion value and text; validate server-side; rate-limit and use captcha where needed; pending reviews never publish automatically. Dependencies: PBI-02;PBI-42;PBI-48. |
| PBI-32 | Review photo upload (Should, Release 2) | Type/size limits; moderation before public display | Add restricted photo uploads with type/signature/size validation private pending storage metadata handling and approval before display. Dependencies: PBI-31;PBI-40;PBI-42. |
| PBI-33 | Helpful votes (Should, Release 2) | One vote per device/session; feeds most-helpful sort | Persist one helpful vote per device/session with deduplication and rate limits; feed most-helpful sort without claiming unique-person verification. Dependencies: PBI-29;PBI-48. |
| PBI-42 | Review moderation (Should, Release 2) | Approve/reject/delete; queue view | Create approved/pending/rejected review lifecycle and moderation queue approve/reject/delete APIs/UI with audit and recomputed public aggregates. Dependencies: PBI-37;PBI-02. |

**Exit gate:** Reviews persist across reload but remain invisible until approved. Average/count/distribution and all four sorts work from approved records, with photos and helpful counts. P3 rating fields and rating filter now close. Zero-review states invent nothing; no verified badge without a real mechanism.

**Demonstration:** Submit ratings/text/photo, approve in queue, inspect public aggregates/photo/list, vote once, sort and remove a review; aggregates update.

### P7 Recommendations analytics and cache freshness

**Owner:** Full-stack engineer with product/privacy owner

**Entry:** P3 verified filter logic, P2 staff operations and P6 real ratings.

**Workstreams:** Implement skippable rule-based preference quiz with allergy constraints budget and no-match recovery. Add staff-curated similar dishes and pairings that reject draft/deleted references and reflect availability. Define minimal consent-aware view/viewer/filter events without camera imagery or sensitive free text; add retention and staff-only aggregate reporting. Implement versioned menu responses bounded revalidation and explicit mutation invalidation across API/browser/CDN.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-35 | Preference quiz (Should, Release 2) | Optional, skippable; craving, spice, dietary restrictions, budget; rule-based results honouring allergen logic | Build skippable rule-based quiz for craving spice dietary restrictions and budget; allergies constrain results and no-match has a useful safe exit. Dependencies: PBI-10;PBI-11. |
| PBI-36 | Curated pairings (Should, Release 2) | Admin sets similar dishes and drink/dessert pairings; shown on dish page | Let authorized staff curate similar dishes drink/dessert pairings; display only valid published links and indicate availability. Dependencies: PBI-38;PBI-12. |
| PBI-44 | Analytics (Should, Release 2) | Tracks dish views, 360 opens/engagement, filter usage; dashboard with ratings and top dishes; consent noted | Track dish views 360 opens/engagement and filter usage under agreed consent/retention policy; staff dashboard includes top dishes and real ratings. Dependencies: PBI-37;PBI-29. |
| PBI-51 | Menu cache/revalidation (Should, Release 2) | Revalidation window set; sold-out and price changes propagate in time | Define measured invalidation/revalidation behavior for price publication and sold-out changes; cap stale responses and test two independent sessions. Dependencies: PBI-41. |

**Exit gate:** Quiz cannot bypass allergen logic; pairings remain valid after edits/unpublish/sold-out. Analytics respects agreed consent/retention and displays actual ratings. Independent sessions confirm proposed 60-second price/availability freshness; stale/error behavior documented.

**Demonstration:** Take/skip quiz, create pairing, inspect allowed analytics, then change price/availability and measure a second session's update time.

### P8 Full release qualification and operations

**Owner:** QA/release lead engineering and restaurant approver

**Entry:** P0–P7 integrated; evidence and cross-phase dependencies available.

**Workstreams:** Run manual/automated WCAG performance RLS/auth/upload/abuse and complete user journeys. Sweep guest/staff controls and internal/external links including error states and production forms. Test actual PostgreSQL upgrades backups restore and compatible frontend/API rollback. Monitor readiness API errors and media failures; rehearse cold starts. Complete operational docs and migrate/upgrade the expiring database before its deadline, even if this phase has not started.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-45 | WCAG 2.2 AA audit (Must, MVP) | axe clean plus manual keyboard and screen-reader pass; target size and dragging alternatives verified | Run axe and manual keyboard screen-reader contrast touch-target and drag-alternative checks across guest/staff/review flows; resolve material WCAG 2.2 AA failures. Dependencies: PBI-16;PBI-49. |
| PBI-46 | Performance budgets (Must, MVP) | Lighthouse CI thresholds on mobile; dynamic imports confirmed | Add mobile Lighthouse CI and explicit transfer/asset budgets; verify dynamic imports and cold/warm realistic network performance on deployed pages. Dependencies: PBI-15. |
| PBI-48 | Security hardening (Must, MVP) | RLS tests, upload validation, rate limiting, input sanitization | Implement continuously from P1: RLS tenant/role negative tests upload validation rate limits safe rendering input validation secret isolation; independently sign off at P8. Dependencies: PBI-02;PBI-37;PBI-40;PBI-31. |
| PBI-49 | Link and button sweep (Must, MVP) | Zero dead links or non-functional buttons | Sweep every guest/staff control and internal/external link including errors back behavior production forms and mobile states; no misleading demo actions. Dependencies: PBI-13;PBI-14;PBI-30;PBI-43. |
| PBI-50 | Docs and deployment (Must, MVP) | Project structure, schema, seed, env example, setup steps | Update setup structure schema seed environment deployment migration rollback backup/restore and monitoring docs; verify Vercel frontend/Render API and preserve database before expiry. Dependencies: PBI-01;PBI-02. |

**Exit gate:** All 48 original Must/Should items satisfy original criteria or approved amendments. All 51 carry explicit state. No critical release-blocking security/accessibility defects. Browser/device budget evidence and restaurant sign-off exist. Restore and rollback rehearsed; PBI-47 closes only after full coverage.

**Demonstration:** On isolated staging, migrate and run journeys, induce API/media failure, restore backup and roll back a compatible application build.

### P9 Gated GLB ordering and verified diners

**Owner:** Product owner engineering and restaurant operations

**Entry:** Core release stable; separate product decisions for later features.

**Workstreams:** Evaluate GLB using existing loader versus literal Three.js/R3F wording with orbit/vertical views/lighting/shadows/lazy-loading evidence. For ordering, specify fulfillment owner kitchen acceptance price/tax state payment requirements and abandoned/rejected orders before approving work. For verified diners, define visit evidence privacy expiry revocation and abuse prevention before displaying badges. Estimate implementation only after each decision.

| PBI | Original item and release | Original acceptance criteria | Planned work and dependencies |
|---|---|---|---|
| PBI-19 | GLB viewer (Three.js / R3F) (Could, Later) | Orbit, vertical angles, lighting, shadows; lazy-loaded | Decide whether existing model-viewer meets the intended GLB capability or Three.js/R3F remains mandatory; implement orbit vertical angles lighting/shadows and lazy-loading on the selected path. Dependencies: PBI-18;PBI-40. |
| PBI-28 | Order basket (Could, Later) | Out of scope for v1 (needs ordering decision) | Keep out of v1; define ordering routing fulfillment pricing state and payment requirements before approving any basket implementation. Dependencies: Ordering scope decision. |
| PBI-34 | Verified diner badge (Could, Later) | Deferred until a verification method exists | Specify a real visit-verification mechanism before adding badges; enforce server-side evidence expiry and revocation if approved. Dependencies: Verification scope decision;PBI-31. |

**Exit gate:** Each item is either authorized and demonstrably meets original acceptance, or has a recorded Deferred/Rejected decision. Decorative basket fake verification and sample-only GLB are not completed production capabilities. No unsupported delivery dates or payment promises.

**Demonstration:** If separately authorized, show real GLB capability and actual ordering/verification lifecycle rather than static UI.


## Cross phase data API and screen deliverables

### Data contracts to agree in P0 and implement incrementally

- Restaurant: identity, currency, locale, branding, operating hours, publication metadata and staff scope.
- Category: restaurant reference, display order, visibility and safe deletion rules.
- Dish: restaurant/category references, name/description, photo/alt text, ordered ingredients, approved dietary/merchandising flags, allergen map, spice, preparation range/scope/update time, availability, publication/soft-delete states and audit metadata.
- Portion: stable identifier, label, serving quantity/units, optional price override and measured dimensions. Preserve integer minor-unit prices and explicit unknown values.
- Media: dish/portion reference, type, ordered sequence manifest or GLB metadata, poster, versions, bytes, validation state, approval actor/time and storage key. Demo is distinct from restaurant approval.
- Review: dish/restaurant, dimension ratings, defined overall score, text/display name/date, moderation state, photo approvals and moderation audit. Helpful votes have a deduplication key and retention policy.
- Staff membership: identity-provider subject, restaurant scope, role, active state and audit history.
- Recommendation/pairing and analytics records: published references, rule/event version, minimum necessary fields and retention/consent state.

Schema changes require Alembic upgrade tests, rollback feasibility checks, PostgreSQL type/constraint validation and migration ordering compatible with deployed API versions. Migration rollback must refuse destructive truncation rather than silently lose data.

### API work packages

Preserve existing public versioned restaurant routes. Extend public reads for combined filters, dish/portion deep links, availability, approved media manifests and approved review aggregates/lists. Add submission/photo/vote endpoints with validation and anti-abuse controls. Add separately protected staff endpoints for settings, drafts, categories, publication, media approval, moderation, pairings, QR generation and analytics.

Define contracts before UI work: null semantics, pagination totals, sort tie-breakers, error codes, validation messages, authorization failures, review lifecycle and cache freshness. Never trust restaurant IDs or role claims supplied directly by a public client. RLS identity context comes from verified server identity and scoped membership.

### Screens and critical flows

Public: homepage; searchable/filterable menu; favorites; deep-linked mobile dish details; ingredient/allergen/nutrition panels; 360 viewer/photo fallback; review list/sorting/submission; optional quiz and pairings; QR/table context.

Staff: sign-in/session-expiry recovery; restaurant settings; category/dish list; draft editor and preview; media upload/validation/approval; publish/unpublish/availability; moderation queue; pairings; table QR generator; analytics dashboard.

Every screen includes loading, empty, error, retry, keyboard/focus and narrow-screen states. Do not expose “save”, “publish” or “submit” actions that only modify temporary component state while implying persistence.

## Additional real dish AR work outside the 51 CSV items

The original CSV explicitly plans sequence 360 and later GLB but does not fully specify restaurant table placement. These supplemental work packages are kept separate so CSV coverage is not inflated:

| Extra work | Timing and owner | Acceptance |
|---|---|---|
| AR-A Asset capture and portion approval | Begin P1/P2; restaurant approver and asset operator | Start with three measured servings spanning solid, detailed/leafy and difficult/glossy cases; approve photos, scale and appearance. Track production effort per dish. |
| AR-B Format contract and delivery | Alongside P5/P9 after GLB capability decision; frontend/backend/media | Versioned portion-matched GLB and prevalidated USDZ, poster, physical dimensions and approval metadata. Only selected format downloads; correct HTTPS/MIME/cross-origin delivery. |
| AR-C Placement and recovery | After AR-B; frontend engineer and physical-device QA | On supported iPhone Safari and Android Chrome, deliberately launch AR, place/reposition and return to the same dish/portion/menu state. Unsupported, denied-camera, failed asset and tracking interruption paths retain photos/details. |
| AR-D Scale and support evidence | Before calling the site a real-dish AR release; QA and restaurant | Compare virtual and measured real plates on every supported path; proposed diameter tolerance ±10% under good tracking. Record device/OS/browser, model version, surface and lighting. Publish supported-device matrix; do not claim native events that cannot be observed. |

These do not replace PBI-14's sequences unless the scope is amended. Their effort is additional to the 54–85 developer-day website estimate. A complete CSV-based website release and a physically validated AR release are distinct milestones.

## Quality plan and measurable acceptance

Targets below are proposed planning targets from the existing requirements, not achieved measurements. Confirm reference devices and exact network profiles in P0.

| Area | Evidence required |
|---|---|
| Public/auth boundaries | Anonymous users see published records only; no public menu mutations; staff roles and tenant scope enforced by API and actual PostgreSQL policies. Test expired/malformed tokens, policy bypass roles and pooled-context reuse. |
| Content safety | Every configured allergen explicit; Unknown distinct from no allergen; no inferred dietary claims. Unknown numeric facts do not silently pass restrictive numeric filters. |
| Accessibility | WCAG 2.2 AA target; axe checks plus manual keyboard and screen-reader journeys; text contrast at least 4.5:1 where required; approximately 44px primary targets; text alternatives for status and gestures; reduced-motion support. |
| Responsive behavior | 320px minimum plus named phone/tablet/desktop widths; no horizontal document overflow; forms/dialogs/focus/fullscreen and navigation usable. |
| Menu transfer | Proposed first usable viewport at most 500KB compressed, initial JS at most 150KB compressed excluding deferred viewer; measure HTML/CSS/fonts/images/data together. |
| Web performance | Proposed lab LCP at most 2.5s and CLS at most 0.1 on named mobile/network profile. Lighthouse CI thresholds agreed and stored. Assess field p75 INP at most 200ms when sufficient real traffic exists. |
| Sequence performance | Agree first-frame timing, total/frame byte ceiling, prefetch window and decoded-memory ceiling after a representative production sequence. Test throttled 4G cold/warm and repeated switching; a GLB byte budget is not automatically a sequence budget. |
| GLB/AR when enabled | Proposed GLB/USDZ target 2–5MB each, 10MB ceiling pending phone tests; p75 model-ready within 8s at 10Mbps/100ms RTT. Record format/device/cache state. |
| Freshness | Proposed 60 seconds maximum for approved price, publication and sold-out changes across two independent guest sessions and relevant caches; agreed behavior if refresh fails. |
| Reviews and abuse | Validation, pending privacy, approved-only aggregate consistency, media limits, vote deduplication and rate-limit/captcha negative tests. No fake reviews or verified badges. |
| Operations | Fresh PostgreSQL upgrade, backup and full restore drill; compatible app rollback; health/readiness/menu-data verification; expiry mitigation and monitoring ownership. |
| AR usability when enabled | Proposed observed pilot: at least 90% place within 20 seconds after viewer readiness; report participant count and actual failures, not just a percentage. |

### Test layers and when they run

1. **Every change:** type/lint/build checks, relevant units and backend API tests. Add actual PostgreSQL tests for constraints/RLS/importers; SQLite alone missed the deployed identifier issue.
2. **Every feature:** meaningful success/denial/failure tests for that feature's UI/API/persistence. Filter combinations, nulls, publication gate, moderation and money calculations need focused logic tests.
3. **Every release candidate:** Playwright guest/staff journeys at phone/tablet/desktop sizes, viewer interactions and recovery, axe, mobile performance, link/button sweep and migration compatibility.
4. **Physical-device sign-off:** native AR paths, camera permission, table placement, scale and handoff restoration cannot be validated by viewport simulation.
5. **After deployment:** public browser reads Render via Vercel, exact CORS origin, deep-route refresh, correct media and metadata, real catalog count, staff authorization and monitoring checks. Test cold Render response separately.

## Roles content inputs and operating ownership

| Role | Responsibilities |
|---|---|
| Product/restaurant approver | Approves scope changes, launch catalog, 12-fixture names, nine-allergen vocabulary, ingredients/allergen/diet claims, timings, portions, hours and merchandising. |
| Engineering lead | Contracts, dependencies, CI, authentication/RLS design, migration and release review; owns the expiring database mitigation plan. |
| Frontend engineer | Guest/staff UX, routing/state restoration, filters, viewer and accessibility implementation. |
| Backend/full-stack engineer | Schema, auth/RLS, publication, media, review persistence, analytics and cache contracts. |
| Media/3D operator | Approved dish photography, ordered sequences, optional GLB/USDZ, physical measurements and source/licensing inventory. |
| QA/release owner | Negative cases, responsive/accessibility/performance/device evidence, defect triage and release recommendation. |
| Restaurant moderator/operator | Review queue, availability updates, content approval turnaround and operational support after release. |

One person can fill multiple roles, but ownership must be named before the relevant phase begins. Engineering cannot substitute guessed content for missing restaurant approval.

Required content package per production dish: approved name/description/price/currency; photo and usage rights; ingredients including supplied sauce/garnish components; explicit allergen/cross-contact status; approved dietary labels; spice and preparation estimate/scope; portion quantities and matching media. Missing required content blocks that dish, not the whole photo-only browsing architecture.

## Risks and responses

| Risk | Trigger and response |
|---|---|
| Database expiry/data loss | Deadline 6 January 2027. Assign owner now; select durable service, export and test restore before cutover; verify counts, secrets, CORS and rollback. Do not rely on a last-day migration. |
| Restaurant content delay | Start collection during P0. Track missing fields per dish; develop with flagged fixtures; restrict production to approved content rather than publish guesses. |
| Asset cost and quality | Trial representative sequences/models early; measure production hours and device decode memory. Photo-only fallback remains supported. |
| Framework/provider ambiguity | Resolve P0 amendments; retain exact source criteria in the matrix. Re-estimate mandatory migrations rather than conceal them inside UI work. |
| RLS/pooling mistakes | Use separate migration/runtime roles, transaction-local context, policy-level negative tests and real PostgreSQL CI. |
| Review spam/unsafe uploads | Private pending storage, constrained validators, rate limits and moderation before display; test rollback of partial uploads and cleanup. |
| Cache lies about price/sold-out | Define freshness contract and mutation invalidation; measure two sessions and error behavior. |
| Native AR variability | Approve exact device/browser matrix, measure actual servings, preserve web information and photo fallback. |
| Accumulated QA debt | Implement checks each phase; P8 is qualification, not the first test effort. |

## Definition of done and work tracking

Each PBI record needs owner, phase, dependency state, original acceptance checklist, scope-amendment reference if any, UI/API/schema/storage impacts, relevant tests, environment evidence and remaining issues.

States: **Not started → Ready → In progress → In review → Accepted**, with **Blocked**, **Partial**, **Deferred** or **Rejected by recorded scope decision** where applicable. “Existing” or “demo” is evidence, not acceptance. Never mark Done merely because a route returns 200, a button exists or an empty-state stub is honest.

A PBI is Accepted only when its original criteria or approved replacement are satisfied end to end, relevant negative cases pass, documentation/configuration is updated and the owning reviewer accepts reproducible evidence. PBI-47 and PBI-48 remain open through final integration despite early infrastructure work.

### Release checklist

- Every one of the 51 IDs appears once in the owning-phase inventory; no missing or duplicate IDs.
- All 36 Must/MVP and 12 Should/Release 2 items are accepted for M3, or each exception has explicit approved treatment. P9's three Could items retain honest deferred/decision states.
- Production content approvals, media rights, user-facing unknowns and sample labels are correct.
- Rating/filter/card dependencies are integrated after P6; all requested review sorts and photos function.
- Accessibility, security, performance, viewport and relevant physical-device evidence recorded.
- Vercel/Render configuration, database durability, migrations, backups, restore, rollback and monitoring validated.
- Production demo-only submission actions removed or clearly isolated; no verified-diner or ordering claims without mechanisms.
- Restaurant approver and release owner sign off; operational owner receives the setup and support guide.

## First execution package

Begin with P0 and a narrow vertical slice through P1–P5: one approved dish → scoped staff draft/edit → server-validated publication → public deep link/filter result → ordered sequence preview → browser Back with preserved context. Add its negative authorization, allergen and failed-asset tests. Keep the 12-fixture dataset for complete automated acceptance; expand the production catalog after the slice works.

In parallel, collect approved content/media, make the durable-database decision and design the review schema/moderation contract. Do not start new architecture or renderer work solely to avoid an unresolved product decision.

## Coverage audit

The companion traceability CSV contains exactly **51 original IDs**, each once, preserving original item text and acceptance criteria. Added AR work is intentionally outside this count.

| Phase | PBI count |
|---|---|
| P0 | 3 |
| P1 | 5 |
| P2 | 5 |
| P3 | 9 |
| P4 | 6 |
| P5 | 5 |
| P6 | 6 |
| P7 | 4 |
| P8 | 5 |
| P9 | 3 |
| Total | 51 |

Coverage means every PBI has a work package or explicit later decision gate; no implementation completion percentage is inferred. Effort estimates and proposed quality targets require P0 confirmation.
