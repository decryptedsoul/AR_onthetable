# Your deliverables for AR on the Table

You provide business decisions, restaurant-approved facts, media rights and human acceptance. Engineering, account configuration, migrations, tests, secret handling and implementation remain my work. Do not send passwords, database credentials or Supabase service-role keys in chat.

## Needed now

| Deliverable | What to provide | Needed for |
|---|---|---|
| Initial administrator | The email address for the first restaurant administrator; identify any editors and their restaurant scope | P2 real sign-in and membership provisioning. No invitation is sent without your instruction. |
| Restaurant approver | Name/role of the person authorized to approve prices, recipes, allergens, dietary claims and media | P1/P2 production content approval |
| Launch catalog | Which dishes and portion variants should be included in the first approved release; the existing 166 items are third-party references | P3 usable real menu and later previews |
| Stack/navigation decision | Confirm retaining the working React/Vite application and fixed navigation, or explicitly request the original CSV's Next.js/Tailwind/floating-navigation alternative | Resolve the original PBI wording without an unrequested rebuild |
| Hosting decision | Choose whether to retain/upgrade Render PostgreSQL or move to another durable PostgreSQL service, with an acceptable monthly budget if paid hosting is allowed | Current free database expires 6 January 2027. I handle backup, restore, migration and verification after the destination is agreed. |

## Restaurant content package

Provide a spreadsheet or document with one row per dish/portion. Supply only facts the restaurant can approve; mark unavailable facts Unknown rather than guess them.

- Dish and category names, description and display order.
- Price, currency, portion label, serving count and quantity/units. Specify whether taxes or service charges are included.
- Full ingredients, including supplied sauce/garnish/compound-ingredient components.
- Allergen declarations and separate cross-contact notes. Current baseline keys: milk, eggs, fish, shellfish, tree nuts, peanuts, wheat, soy and sesame. Confirm whether the restaurant needs a different list. Unknown is not allergen-free.
- Dietary claims the restaurant explicitly approves: vegetarian, vegan, halal, gluten-free and dairy-free. Do not derive these from photographs or dish names.
- Preparation estimate minimum/maximum in minutes, what it includes, spice level 0–5, possible adjustments and an update date.
- Availability and the person responsible for keeping sold-out information current.
- Approved Bestseller/Chef's Special choices and homepage popular/chef-pick dishes; these are curated claims, not invented sales metrics.
- Optional nutrition with source, serving basis, calories, protein, carbohydrate and fat. It remains hidden when absent and labelled estimated where appropriate.
- Official restaurant name/logo, usage permission, hours, location/contact links and preferred wording.

**Acceptance:** the restaurant approver signs off the launch records. Until then, reference prices and unknown information stay labelled, and fictional fixtures stay separate from the production restaurant.

## Media and preview assets

| Deliverable | Required content | When |
|---|---|---|
| Dish photographs | Correct dish/portion, original or licensed files, usage rights and any photographer credit | Before P3 content sign-off; photo-only dishes are supported |
| Ordered 360 sequences | Frames from the same serving/camera setup, ordered filenames, intended first frame and matching dish/portion ID | P2 upload pipeline/P5 sequence preview |
| Measured real servings | Food quantity and plate/serving dimensions, with a named restaurant approver | Before real-scale AR work |
| GLB/USDZ masters or access to capture | Approved appearance, matching portion, source files/rights and measured physical units; nominate a 3D operator if assets must be produced | Later GLB/AR work; these are not supplied by the avocado demo |
| Initial asset selection | Three representative servings to trial: solid/matte, detailed/leafy and a difficult glossy case, or agree replacements | Early asset-production trial |

I handle upload validation, conversion/optimization, versioning, storage and technical/device tests. You or the asset operator supply/capture the food and approve that it represents the restaurant's actual serving.

## Decisions before later phases

- **P4 QR:** table-number list, where QR codes will be printed/displayed, and the public destination/brand wording. I generate and validate the printable files.
- **P6 reviews:** name a moderator; approve publication/removal rules, display-name/privacy policy and the overall-rating formula for taste/presentation/portion/value. Provide genuine, permissioned initial reviews only if desired; no fake reviews are needed.
- **P7 recommendations:** approved pairings and quiz preferences; confirm budget interpretation and no-match behavior.
- **P7 analytics:** approve which minimal events may be collected, consent behavior, retention and who may view staff reports.
- **P9 ordering:** explicitly decide whether ordering is wanted. If yes, define kitchen/order routing, fulfillment owner, taxes, cancellation/refund expectations and whether payment is in scope before development is estimated.
- **P9 verified diner badge:** agree a real visit-verification method before any badge appears. It remains deferred without one.

## Human acceptance and approvals

- Supply access to the selected physical iPhone/Android devices and restaurant table/lighting conditions, or nominate testers who can run the checks.
- Approve representative dish photos/sequences/models and compare any AR serving against a measured real plate. Agree the proposed scale tolerance and loading/usability targets.
- Arrange a small restaurant/guest pilot and identify who accepts content and operational behavior.
- At each phase report, approve or request changes **before that phase is pushed to GitHub**. A push approval does not automatically authorize a production deployment or paid upgrade.

## What is already handled

- Vercel frontend and Render backend prototype deployment.
- Supabase CLI installation and verified login.
- Dedicated default-Free AR on the Table Supabase project in Singapore, separate from your existing projects.
- Local public Supabase connection configuration; you do not need to retrieve or paste API secrets.
- P0 and P1 source pushes with passing hosted verification.

## Current sequencing

You requested starting the next phase while these inputs are collected. P3 work can proceed locally using the existing contracts and explicit unknowns. P2 remains open for media, staff provisioning and remaining editor/integration checks. No pending P2 item is treated as complete, and no new push or live deployment is implied by this parallel work.
