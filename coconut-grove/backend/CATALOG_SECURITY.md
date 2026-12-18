# Catalog content and PostgreSQL policies

## P1 contracts

The nine baseline allergen keys are milk, eggs, fish, shellfish, tree_nuts, peanuts, wheat, soy and sesame. These are a configurable application baseline, not a claim about local legal coverage. States are exactly contains, may_contain and unknown. An explicit Unknown satisfies completeness but never asserts absence. Unsupported keys and inferred dietary labels are rejected by the content validator.

The public API expands missing imported statuses to Unknown; the database preserves an empty map for unconfirmed legacy content so missing and explicitly reviewed data remain distinguishable. Ingredients, timing, spice, photos, portion quantities and approval are not invented for existing sourced records.

New staff publication must call the shared publisher in app/content.py. It rejects missing mandatory facts, incomplete allergen maps, bad prep/spice ranges, invalid timestamps, missing approval and missing portion price/quantity. P2 must wire this into every write/publish route and derive approval identity from verified staff credentials, never from a trusted public request field. No staff write endpoints exist yet. The offline source importer remains an explicit operator action for reference content; it does not turn those references into approved restaurant facts.

Run the explicit demo seeder after migration with `python -m app.seed_demo`. It creates twelve fictional samples in restaurant grove-demo and seven categories. It does not alter coconut-grove. Names, recipes, diets, pricing and approval markers are illustrative fixtures for acceptance tests, not restaurant endorsements.

## Row level security

Migration 0005 enables PostgreSQL RLS on restaurants, categories, dishes, portions and catalog_editors. Public reads expose published dishes/portions; restaurant/category metadata is public. Non-owner principals without an editor mapping cannot mutate catalog rows or read drafts. An operator-provisioned catalog_editors mapping grants a named database role access only to the mapped restaurant. Clients cannot self-provision mappings.

Provision distinct migration/operator and runtime identities. Runtime identities must be NOSUPERUSER, NOBYPASSRLS and must not own the tables or inherit the owner role. Give only required schema/table privileges. Public runtime should normally receive SELECT only; policy tests deliberately grant broader SQL privileges to prove RLS still denies writes. Do not grant runtime write privileges on catalog_editors.

Table owners and superusers bypass these policies. The currently deployed owner database credentials are not changed by adding a migration; production RLS enforcement is not claimed until runtime credential provisioning and negative-role verification are completed. Identity/session selection for future staff access belongs to P2 and must use trusted server-side configuration; no client-supplied SET ROLE value is allowed.

Use transaction-local role switching only from a properly provisioned server identity, and test that pooled connections return to the baseline role after transactions. Never grant a public login membership in an editor role. The P1 policy test creates a random non-login role in a dedicated test schema/database, exercises draft visibility and denied self-grants/writes, and drops that test role after revoking its privileges.

SQLite has no PostgreSQL RLS equivalent. Local tests validate content/migration/API contracts; actual PostgreSQL policy execution is required separately. P1 policy tests must run after the approval-gated push, before this phase can be marked PostgreSQL-verified.

## Deployment and recovery

Apply Alembic migrations once with operator credentials, test on an isolated database first, then configure least-privileged runtime credentials. Never run unit/policy tests on production. Existing reference records and prices are preserved. Content downgrade refuses to drop approved records without explicit export/remediation; schema downgrade is not a substitute for a database backup. No P1 migration or credential change has been applied to the live service in this work package.
