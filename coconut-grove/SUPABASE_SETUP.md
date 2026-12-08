# Supabase project for AR on the Table

Created with user authorization on 7 December 2026.

| Setting | Value |
|---|---|
| Project | AR on the Table |
| Reference | muajkmigwrkuszbsxjvn |
| Region | Singapore, ap-southeast-1 |
| Organization | AR on the Table, xivbfungnluduhhnfgeb |
| Project origin | https://muajkmigwrkuszbsxjvn.supabase.co |
| Dashboard | https://supabase.com/dashboard/project/muajkmigwrkuszbsxjvn |

The separate organization uses the default Free plan. Existing organizations and inactive projects were not modified. No billing upgrade was requested or performed. The project was observed ACTIVE_HEALTHY and its public JWKS advertises an ES256 signing key.

## Local configuration

The frontend's ignored environment file contains only its public Supabase origin and publishable key. The backend's ignored environment file contains SUPABASE_URL. No database migration, production environment or Vercel/Render deployment was changed by project creation. The catalog still lives on Render; no restaurant data was copied to Supabase.

Python does not automatically read the backend environment file. Set SUPABASE_URL explicitly when starting the local backend, as described in the setup guide; restart Vite after public environment changes. Public frontend configuration never contains service-role or database secrets.

The generated project database password is stored separately under the current Windows user's local Supabase directory using Windows user encryption, not in the repository. It is not needed for browser authentication and was not printed in chat. Recover/reset it through the appropriate local user or Supabase dashboard if database operations are explicitly needed later.

## P2 status and remaining setup

The local staff workspace route is /staff. It uses the official Supabase browser client for password sign-in and in-memory sessions with refresh; protected API operations independently verify asymmetric tokens and require an active restaurant membership. Dashboard access does not automatically make someone a restaurant staff member. The API rejects owner/superuser/BYPASSRLS runtime credentials for staff operations.

Identify the intended administrator account before creating application users/memberships. No invitation email is sent merely by setting up this project. No public registration is exposed in the staff workspace. Staff accounts must exist in this project's Auth service and be provisioned by a trusted operator, together with scoped database roles/memberships.

Completed locally: authentication boundary, protected staff catalog/settings/category/draft/publish/unpublish/availability/archive APIs, audit records, staff sign-in and basic catalog editor. Published dishes must be unpublished before draft edits. The current editor guards multi-portion dishes rather than silently replacing their portions; full multi-portion editing and draft preview are still pending.

Media upload/validation/approval and Supabase storage policies are not implemented or configured yet. Do not claim P2 complete until these and role provisioning and actual login integration pass. The user subsequently authorized separate phase checkpoint pushes; P2 source was pushed as 56df0d5 on deploy/ar-onthetable-render. Production migrations, credentials and deployments remain unchanged.

## Verification isolation

Browser tests use a fictional Supabase origin and intercepted invalid-login response, never the real project's login endpoint. Backend tests use generated cryptographic keys, temporary catalogs and explicit authorization tests. Real-project account/session verification remains a separate step after the administrator identity is provided.
