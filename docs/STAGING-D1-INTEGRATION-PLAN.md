# SPORTS ONE — Staging D1 integration and transaction verification

Status: **runbook only; no Cloudflare account, database, secret, Access policy or deployment was changed.**

This runbook defines the next verification gate for the account/role API. It is deliberately separate from the public GitHub Pages demo and from any production D1 database.

## 1. Required isolation

- Use a dedicated Cloudflare staging account where possible, or at minimum a separately named D1 database such as `sports-one-staging`.
- Never point staging commands at the production database ID.
- Keep the staging Worker name and route separate from production.
- Protect staging `/api/v1/*` and `/api/admin/*` with a staging Cloudflare Access application. Use test identities and staging-only group UUIDs.
- Do not configure platform reviewer, grant or revoke groups until the staging identities and policies have been independently verified.
- Keep all API keys and Access values in Cloudflare secrets/variables. Never commit them.
- Take a D1 backup/export before applying migrations to any remotely hosted database.

## 2. Create a separate staging configuration

Create a local, untracked `backend/wrangler.staging.toml` based on the following template. Substitute only the staging database ID returned by Cloudflare; do not copy the production ID.

```toml
name = "sports-one-api-staging"
main = "worker.js"
compatibility_date = "2026-12-21"

[vars]
ALLOWED_ORIGINS = "https://<staging-site-origin>"
AUTH_ACCESS_TEAM_DOMAIN = "https://<staging-team>.cloudflareaccess.com"
AUTH_ACCESS_AUD = "<staging-access-application-aud>"
AUTH_ACCESS_ROLE_REVIEW_GROUP_ID = "<staging-review-group-uuid>"
AUTH_ACCESS_ROLE_GRANT_GROUP_ID = "<staging-grant-group-uuid>"
AUTH_ACCESS_ROLE_REVOKE_GROUP_ID = "<staging-revoke-group-uuid>"

[[d1_databases]]
binding = "DB"
database_name = "sports-one-staging"
database_id = "<STAGING_DATABASE_ID>"
migrations_dir = "migrations"
```

Do not use real production group IDs in this file. Add the file to local Git excludes (or keep it outside the repository) because it contains environment-specific identifiers.

## 3. Create and migrate the staging database

From `backend/`:

```bash
npx wrangler login
npx wrangler d1 create sports-one-staging
# Put the returned staging database ID into wrangler.staging.toml.
npx wrangler d1 migrations list sports-one-staging --remote --config wrangler.staging.toml
npx wrangler d1 migrations apply sports-one-staging --remote --config wrangler.staging.toml
npx wrangler d1 migrations list sports-one-staging --remote --config wrangler.staging.toml
```

Expected migration order:

1. `0001_create_club_enquiries.sql`
2. `0002_platform_foundation.sql`
3. `0003_role_lifecycle_and_permissions.sql`
4. `0004_organization_role_reviewer_delegations.sql`

Confirm the migration history and required tables/indexes before deploying the staging Worker. Do not apply migrations to production as part of this test.

## 4. Deploy and verify staging only

Set staging-only provider secrets if the football endpoints are part of the test. Then:

```bash
npx wrangler deploy --config wrangler.staging.toml
```

Verify the staging Worker health endpoint and confirm that the account service reports configured. A configuration flag alone is not proof of a successful authenticated D1 request.

Configure the staging Access application to protect the account and admin API paths. Test:
- unauthenticated requests are denied;
- a signed-in user can read and update only their own profile/preferences;
- role request submission does not grant a role;
- a user cannot approve/reject their own request;
- platform approval requires both reviewer and grant groups;
- an organization delegate can see/review only the exact delegated organization;
- review-only delegates cannot grant or revoke;
- expired/revoked delegations and delegations whose owner/admin delegator lost membership are rejected;
- one scope revocation does not revoke a different organization/resource scope;
- re-grant after revocation reactivates only the exact approved scope;
- platform_admin and super_admin cannot be granted/revoked through the ordinary workflow.

Use synthetic test identities and synthetic data only.

## 5. D1 batch atomicity / rollback test

The current automated HTTP suite uses a deterministic D1 test double. It verifies route behaviour and that the expected statements are composed into a batch, but it does **not** execute those statements against SQLite/D1 or prove transaction rollback.

Before treating role review as production-ready, add and run a staging-only integration harness that uses the actual staging D1 binding and calls `env.DB.batch([...])`:

1. Insert a uniquely named disposable fixture into a dedicated test table (or use a transaction-test table created only in staging).
2. In the same D1 batch, follow it with a statement guaranteed to fail a database constraint.
3. Assert the batch rejects.
4. Query the fixture and assert the first insert was rolled back and is absent.
5. Repeat with a successful batch and assert both statements persisted.
6. Clean up test fixtures and verify no production database was referenced.

Do not create a public HTTP route for this test. Keep the harness local or behind a staging-only test runner and remove any temporary test table/data afterward. Record the Wrangler version, database name/ID fingerprint (never credentials), migration history and test output. If the staging account cannot safely run the harness, leave the rollback gate marked **not verified**.

## 6. Browser / Access end-to-end tests

Run browser tests only against the staging hostname and staging Access app:
- sign-in and sign-out;
- expired session and denied identity;
- user A cannot read/update user B;
- reviewer, grantor and revoker group separation;
- delegated organization reviewer lifecycle;
- same-site/cross-site cookie behaviour for the selected website/API domains;
- CSRF/origin policy and allowed/disallowed origins;
- audit events for grant, reject, revoke and delegation changes.

Do not put Access JWTs, cookies, emails or personal records into CI logs or screenshots.

## 7. Exit criteria

The staging gate is complete only when all are true:

- [ ] Staging D1 database is distinct from production.
- [ ] All four migrations apply cleanly and are recorded.
- [ ] Worker is deployed to the staging service only.
- [ ] Staging Access policies and group IDs are verified.
- [ ] Real D1 batch rollback and success-path tests pass.
- [ ] Browser tests cover self-service, reviewer and delegated organization boundaries.
- [ ] Audit records and cleanup are verified.
- [ ] Provider licensing, data protection, retention and operational monitoring are reviewed.

A green GitHub Pages deployment or a passing D1 test-double suite does not satisfy these staging or production criteria.
