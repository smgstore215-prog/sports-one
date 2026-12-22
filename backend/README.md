# SPORTS ONE API gateway

This folder contains a Cloudflare Worker API gateway for API-FOOTBALL v3. It keeps the provider key on the server and exposes a small, stable set of read-only endpoints.

## Routes

| Route | Purpose | Cache |
|---|---|---:|
| `GET /api/health` | Service and provider-key configuration check | none |
| `GET /api/football/live` | All currently live football fixtures | 15 seconds |
| `GET /api/football/fixtures?date=YYYY-MM-DD&timezone=Australia/Melbourne` | Fixtures for a date | 120 seconds |
| `GET /api/football/fixture?id=FIXTURE_ID` | One fixture; provider response includes available embedded match details | 30 seconds |

The gateway validates input, allows GET/OPTIONS only, applies an origin allowlist, returns consistent JSON errors, and caches successful provider responses using the Workers Cache API. It does not expose arbitrary upstream URLs or accept a provider key from the browser.

## Steward-only sports data endpoints (merged into main; not deployed)
| Route | Purpose | Access |
|---|---|---|
| `GET /api/admin/sports-data/quality` | Aggregate data-quality counts; no record-level PII | Signed Access JWT + data steward group |
| `POST /api/admin/sports-data/sources` | Register a source; rights are always `review_pending` | Steward group + allowed Origin |
| `POST /api/admin/sports-data/entities` | Issue an AU provisional entity ID and source record | Steward group + separate import group + source rights `approved` + allowed Origin |
| `GET /api/admin/sports-data/source-rights-queue?status=review_pending` | Read a bounded source-rights review queue and latest decision summary | Steward + separate rights-review group |
| `POST /api/admin/sports-data/sources/{sourceId}/rights-review` | Independently approve, restrict or prohibit source reuse rights | Steward group + separate rights-review group; registrant cannot self-review |
| `GET /api/admin/sports-data/verification-queue?state=...` | List bounded source-record verification queue | Steward + dedicated verification group |
| `POST /api/admin/sports-data/source-records/{recordId}/verification` | Record verified/stale/conflicted/rejected decision, checked date, confidence and field-level evidence | Steward + verification group + source rights approved |
| `POST /api/admin/sports-data/merge-reviews` | Submit potential duplicate pair for review | Steward + import group; both entities must be AU and same type |
| `GET /api/admin/sports-data/merge-reviews?status=pending` | Read bounded duplicate-review queue | Steward + separate merge-review group |
| `POST /api/admin/sports-data/merge-reviews/{reviewId}/decision` | Record approved/rejected duplicate decision without merging records | Steward + merge-review group; submitter cannot self-review |

Configure `AUTH_ACCESS_DATA_STEWARD_GROUP_ID`, `AUTH_ACCESS_DATA_IMPORT_GROUP_ID`, `AUTH_ACCESS_DATA_RIGHTS_REVIEW_GROUP_ID`, `AUTH_ACCESS_DATA_VERIFY_GROUP_ID` and `AUTH_ACCESS_DATA_MERGE_REVIEW_GROUP_ID` as separate Cloudflare Access group IDs. Import, rights review, record verification and duplicate review must be separately restricted. Existing Access issuer/audience, allowed origins and D1 binding are also required. A steward cannot set a source to approved through the registration endpoint; only the independent rights-review group can record a decision, and the source registrant cannot approve their own source. Entity creation is restricted to Australia and creates provisional/unverified records only. Every write includes a security audit event.

The contract tests use a deterministic D1 test double. They are not proof of real D1 transaction behaviour or a configured Cloudflare Access environment. The source-rights queue/read and decision APIs, verification queue/decision APIs and non-destructive duplicate-review APIs are merged into main but not deployed. Migration 0007 makes source-rights review audit events immutable; a new decision must be recorded as a new event. A restricted static dashboard prototype is present at `sports-data-steward.html`, including source-rights, verification and duplicate-review queues; it is not operational until Worker/D1/Access staging configuration and role-separated browser tests are complete. No production import is implemented. Verification requires approved source reuse rights and field evidence; merge decisions are audit-only and never rewrite/delete canonical entities.

For staging-only migration preflight, validation and recovery requirements, see [D1-STAGING-MIGRATION-RECOVERY-RUNBOOK.md](../docs/D1-STAGING-MIGRATION-RECOVERY-RUNBOOK.md). Offline migration contract checks run in Site Quality CI via `scripts/test_d1_migration_safety.py`. They do not connect to remote D1.

## Deploy

1. Create a Cloudflare account and install Wrangler locally: `npm install --save-dev wrangler`.
2. From this directory, authenticate with `npx wrangler login`.
3. Create an API-FOOTBALL account and choose a plan that covers the leagues and usage you need. A key is required; do not put it in the repository or frontend.
4. Set the encrypted secret: `npx wrangler secret put API_FOOTBALL_KEY`.
5. Edit `wrangler.toml` and set `ALLOWED_ORIGINS` to the exact deployed website origin(s). Keep localhost only for development.
6. Deploy: `npx wrangler deploy`.
7. Open `https://YOUR-WORKER-DOMAIN/api/health`. Confirm `providerConfigured: true`, then test the live and date routes.

For local development, run `npx wrangler dev --var 'ALLOWED_ORIGINS:http://localhost:8000,http://127.0.0.1:8000'` from this directory. This overrides the production-only origin allowlist for the local dev session.

## GitHub Actions deployment

The repository workflow `.github/workflows/deploy-worker.yml` can deploy this Worker after backend changes or when started manually from the Actions tab. It requires these repository secrets:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with the permissions required by Wrangler to deploy Workers (and D1 if you are applying D1 changes separately).
- `CLOUDFLARE_ACCOUNT_ID`: the target Cloudflare account ID.

Add them in GitHub repository **Settings → Secrets and variables → Actions**. Do not paste tokens into issues, commits, chat, or workflow files. If either secret is missing, the workflow deliberately skips deployment and writes a warning to the run summary; a green workflow result in that case does **not** mean the Worker is deployed.

The workflow deploys the Worker code only. It does not create the D1 database, apply migrations, configure Cloudflare Access, or populate Worker secrets/variables. Complete those setup steps below and in the Admin section before using enquiry storage or the private dashboard.

## Provider and quota notes

SPORTS ONE is currently a static GitHub Pages site. This Worker is a separately deployed backend; committing it does not deploy it. API-FOOTBALL is a commercial provider with account-specific quotas and competition coverage. Its documentation describes fixture/live data refreshes and notes that some competitions may not have live coverage. Tune polling and cache durations to the selected plan; do not poll every visitor independently. The Worker currently supports football only. Cricket, basketball and tennis remain on their existing TheSportsDB schedule integration until a suitable licensed provider and coverage are selected.

## Security / production checklist

- Keep `API_FOOTBALL_KEY` as a Cloudflare secret only.
- Restrict `ALLOWED_ORIGINS` to the real site origin(s).
- Add a Cloudflare rate-limiting rule before promoting the endpoint publicly; origin checks alone are not user authentication.
- Monitor provider quota and upstream 429 responses.
- Review provider terms, competition rights, display attribution and commercial-use terms before launch.


## Club enquiry intake (Cloudflare D1)

The Worker supports POST /api/clubs/enquiries. It validates a club enquiry and stores it in D1; it does not create memberships, confirm trial bookings or process payments.

1. Create a D1 database: npx wrangler d1 create sports-one.
2. Copy the returned database ID into the commented D1 binding in wrangler.toml and uncomment it.
3. Apply the schema: npx wrangler d1 migrations apply sports-one --remote.
4. Deploy the Worker again: npx wrangler deploy.
5. Check GET /api/health; it should report enquiriesConfigured: true.
6. In clubs.html, set the sports-one-api meta tag content to the deployed Worker base URL (for example, https://your-worker.your-subdomain.workers.dev). Do not include a trailing slash.

The endpoint validates field lengths, email and enquiry type, rejects non-JSON requests, and streams the request body while enforcing the 12 KB limit before buffering the full payload. It rejects malformed UTF-8, uses parameterized D1 inserts, requires an Origin header from the exact ALLOWED_ORIGINS allowlist, rejects wildcard CORS origins, and returns a reference on successful storage. It uses a honeypot as a basic spam signal; this is not bot protection by itself. CORS is not authentication and a forged/non-browser request can bypass browser CORS rules, so keep the server-side Origin check and add edge rate limiting before launch. Enquiries contain personal information; publish a privacy notice and retention period, restrict D1 access, and establish a deletion process.

### Required public-launch protections

- In Cloudflare Security > WAF > Rate limiting rules, create a rule for POST /api/clubs/enquiries. Start conservatively (for example, 5 requests per IP per 10 minutes) and use a managed challenge or block action; tune it to avoid blocking shared school/club networks.
- Enable Cloudflare Bot Fight Mode / available bot protections for the Worker hostname.
- Add Cloudflare Turnstile to the enquiry form and verify its token server-side with a Worker secret before accepting submissions. Do not treat a client-side widget alone as verification.
- Keep ALLOWED_ORIGINS to exact production origins. Never use * for a credentialed/private API.
- Protect /api/admin/* with a Cloudflare Access Allow policy for named administrators only, enable MFA/strong identity-provider authentication, and retain the Worker-side JWT signature, issuer, audience, expiry and email allowlist checks.
- Keep API keys and Access configuration in Worker secrets/variables, never in HTML, JavaScript, commits or screenshots. Rotate any key that may have been exposed.
- Use least-privilege Cloudflare and GitHub accounts, enable MFA, protect the main branch, and review dependency/security alerts.
- Monitor Worker errors, rate-limit events and provider quota. Back up D1 and define an enquiry retention/deletion schedule.
- Re-test allowed and disallowed origins, unauthenticated admin requests, invalid inputs, oversized payloads and rate limits after each deployment.

The Worker now sends defensive API response headers (nosniff, frame denial, restrictive referrer/permissions policy), no longer enables credentialed CORS, requires a trusted Origin header for public enquiry POSTs, and caps declared and actual request-body size. These controls reduce exposure but do not make a site impossible to hack. The Worker is still separate from GitHub Pages and must be deployed for these changes to take effect.


## Private club enquiry administration

A private dashboard shell is available at `/admin.html`. It is not a public enquiry viewer: the API returns personal records only after Cloudflare Access authentication and a second Worker-side JWT verification.

### Configure before use

1. Deploy the Worker and create/apply the D1 migration as described above.
2. In Cloudflare Zero Trust, create an Access self-hosted application for the Worker hostname and protect the path `/api/admin/*`. Use an Allow policy restricted to the administrator email addresses. Do not use a public/bypass policy.
3. Set Worker variables:
   - `CF_ACCESS_TEAM_DOMAIN`: your Cloudflare Access team issuer origin, e.g. `https://your-team.cloudflareaccess.com` (no trailing slash required).
   - `CF_ACCESS_AUD`: the Access application's AUD tag.
   - `ADMIN_EMAILS`: comma-separated exact administrator email addresses.
4. Set the `sports-one-api` meta tag in `admin.html` to the deployed Worker base URL. Keep the website origin in `ALLOWED_ORIGINS`.
5. Open the GitHub Pages admin page and sign in when redirected by Cloudflare Access. Test with an allowed account and a non-allowed account.

The API provides the exact list route `GET /api/admin/club-enquiries?status=all|new|contacted|closed&limit=50` (nested or trailing-slash GET paths return 404) and `PATCH /api/admin/club-enquiries/{reference}` with JSON `{"status":"new|contacted|closed"}`. Results are capped at 100 records per request. There is no delete endpoint. The Worker validates the Access JWT signature against the team's published signing keys and checks the exact issuer (configured team domain, with or without a trailing slash), audience, expiry, not-before time and the configured email allowlist. The issuer comparison follows Cloudflare's documented issuer format; the configured team domain should be the origin only, for example `https://your-team.cloudflareaccess.com`. CORS is not authentication; the JWT check is mandatory. Protect the admin API path with Access as well, keep the allowlist narrow, and do not share admin sessions.

The dashboard is a static shell and can be visible on GitHub Pages, but enquiry data and status changes remain inaccessible without the Access-protected API. Cross-site Access cookie behavior depends on browser privacy settings; for production, a custom domain with the dashboard and API on the same site is recommended. The feature is not live until the Worker, D1 binding, Access application, variables and dashboard API URL are configured.

### Admin API request hardening

The admin status-update endpoint accepts only a small JSON object (`status` must be `new`, `contacted` or `closed`). It requires an `Origin` header from the exact configured allowlist (disallowed origins are rejected by the shared CORS guard; a missing Origin on PATCH is rejected before Cloudflare Access JWT verification and its remote certificate lookup), rejects non-JSON content types, streams and enforces the 2 KB body limit before buffering the full payload, and rejects malformed UTF-8 before attempting a database update. This Origin check is an additional browser-request safeguard, not a substitute for Cloudflare Access JWT authentication. The CI quality workflow also syntax-checks inline JavaScript embedded in HTML pages, in addition to standalone `.js` files.

### GitHub Actions deployment (recommended)

The repository includes `.github/workflows/deploy-worker.yml`. It deploys this Worker when files under `backend/` change on `main`, or when manually dispatched. Before it can deploy:

1. In Cloudflare, create an API token scoped to the target account with permission to edit Workers (and the required D1 permissions only if you later automate database changes). Copy the account ID from the Cloudflare dashboard.
2. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never commit either value.
3. Add the provider key in Cloudflare as a Worker secret from a trusted local terminal: `cd backend && npx wrangler secret put API_FOOTBALL_KEY`. Do not store the provider key in GitHub workflow YAML or frontend files.
4. Run **Actions → Deploy Cloudflare Worker → Run workflow**, or push a backend change. If the two GitHub secrets are missing, the deploy job is skipped and a setup notice is shown.
5. After deployment, test `/api/health`. It should report `providerConfigured: true` once the provider secret exists. It will report `enquiriesConfigured: false` until D1 is created and bound.

The workflow deploys the Worker only. It does not create a Cloudflare account, API token, D1 database, Access policy, rate-limit rule, Turnstile configuration, or dashboard API URL. Complete those account-side steps before accepting real enquiries or exposing admin data. Keep production origins exact in `ALLOWED_ORIGINS` and remove localhost origins from production configuration.


## Automated backend schema validation

The repository quality workflow runs `python3 scripts/validate_backend.py`. It checks the D1 migrations against an in-memory SQLite database (required tables, columns and indexes, representative inserts, CHECK constraints, the 17-role catalogue, no automatic role assignments, no baseline restricted-permission grants, duplicate pending role-request rejection, cancellation/re-request/approval transitions, scoped assignment creation, invalid expiry rejection and global-scope integrity), guards key Worker Access JWT validation checks (issuer, audience, expiry, not-before and signature verification), and runs Node Web API runtime tests against the Worker helpers. Runtime coverage includes bounded request streaming (valid, oversized, exact-limit, malformed UTF-8, stream-read failure and cancellation failure), exact-origin CORS allow/deny behavior, PATCH-specific Origin policy, strict JSON media-type handling (including charset parameters and rejection of JSONP), exact admin enquiry route matching, UUID-v4 reference validation, and strict calendar-date validation including leap years. A source-order guard verifies that the admin PATCH Origin check runs before Cloudflare Access JWT verification and its remote certificate lookup. These are local regression checks; they do not connect to or modify your Cloudflare D1 database, verify a live Access identity, or replace an end-to-end authenticated deployment test.

The CI source-order regression guard also verifies both write handlers (`handleClubEnquiry` and `handleAdminEnquiries`) reject a non-JSON media type before calling the bounded request-body reader. This prevents unsupported payloads from being consumed before the content-type policy is enforced.

## SPORTS ONE account and personalization API

The Worker now includes an initial authenticated account slice backed by the second D1 migration:

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/me` | Provision on first verified sign-in and return the user's basic profile |
| GET | `/api/v1/me/preferences` | Read field, multi-sport, skill, goals and nearby-discovery preferences |
| PUT | `/api/v1/me/preferences` | Validate and save the signed-in user's preferences |
| GET | `/api/v1/me/roles` | Read explicitly assigned roles and active organization memberships |
| GET | `/api/v1/me/role-requests` | Read the signed-in user's role request history |
| POST | `/api/v1/me/role-requests` | Submit a self-service role request (no access is granted) |
| POST | `/api/v1/me/role-requests/{requestId}/cancel` | Cancel the signed-in user's own pending request |
| GET | `/api/admin/role-requests?status=pending` | Platform reviewer group or exact-organization delegation |
| POST | `/api/admin/role-requests/{requestId}/review` | Platform reviewer/grant groups or exact-organization review/grant delegation |
| POST | `/api/admin/role-assignments/revoke` | Revoke one exact role scope; platform revoke group or exact-organization delegated revoker |
| POST | `/api/admin/organizations/{organizationId}/role-reviewers` | Active organization owner/admin delegates or revokes scoped reviewer capabilities |

### Configure identity and database

1. Create or select the D1 database used by the Worker and bind it as `DB` in `wrangler.toml`.
2. Review and apply the migrations from `backend/` in order: `npx wrangler d1 migrations apply sports-one --remote`. `0001_create_club_enquiries.sql` creates the club enquiry foundation; `0002_platform_foundation.sql` adds identity-linked user profiles, preferences, role assignments, organizations, memberships, guardian links, versioned consent records and audit events; `0003_role_lifecycle_and_permissions.sql` adds the role-request, permission registry and scoped-assignment schema; `0004_organization_role_reviewer_delegations.sql` adds an empty-by-default organization reviewer delegation table. Neither migration grants elevated roles or reviewer delegations. The Worker exposes self-service role requests, platform-group-gated review/grant/revocation, and exact-organization reviewer delegation managed by active organization owners/admins. Back up the target D1 database and verify the migration history before applying any remote migration.
3. In Cloudflare Zero Trust, create an Access self-hosted application for the Worker API and protect `/api/v1/*`. Require authenticated users under the intended account policy; do not expose this path through a bypass policy.
4. Set Worker variables `AUTH_ACCESS_TEAM_DOMAIN` (issuer origin, e.g. `https://your-team.cloudflareaccess.com`) and `AUTH_ACCESS_AUD` (the Access application's exact AUD tag). The Worker verifies the Access JWT signature using the team's published keys and checks issuer, audience, subject, email, expiry and not-before claims.
5. Ensure the browser reaches the protected API through the Access application so Cloudflare supplies `Cf-Access-Jwt-Assertion`. A same-site custom domain for the website and API is recommended; cross-site Access cookie restrictions can otherwise interrupt browser sessions.
6. Check `GET /api/health`; `accountServiceConfigured` reports whether the D1 binding and identity variables are present. This is a configuration check, not proof that an Access login or database query has succeeded.

The first verified sign-in creates a user record using the identity provider's issuer and subject. The browser cannot choose the user ID. Profile and preference requests are scoped to that verified identity. Role and organization permissions are separate records and are never inferred from a sport or primary-field preference. The current API provides platform-group-gated review/grant/revocation and organization-scoped delegated review/grant/revocation. Active organization owners/admins can delegate capabilities for their organization; delegated reviewers cannot see or decide requests for other organizations or global requests. The `/api/v1/me` role summary only lists assignments with an unrevoked, unexpired scope. Revoking one organization/resource scope does not remove another scope for the same role; an approved request can reactivate the same exact scope. Organization administration, guardian verification and consent-management write endpoints remain outstanding. Role request submission requires active membership for organization-scoped requests; a request never grants access.

### Current scope and production gates

This is an initial account foundation, not a complete production identity platform. It uses Cloudflare Access as the identity assertion source; a dedicated consumer OIDC sign-in experience, account recovery, user-facing role requests, organization invitations, guardian verification, consent screens, account deletion/export and end-to-end browser session handling still need implementation and testing. Do not enable health, wearable or child-data features until their explicit consent, access and retention workflows are implemented. Apply edge rate limits to authenticated routes and test with a real Access application before launch.



### Role review Access groups

The reviewer endpoints require these Cloudflare Worker environment variables, set to Cloudflare Access group UUIDs:

- `AUTH_ACCESS_ROLE_REVIEW_GROUP_ID`: platform group allowed to view the platform review queue and reject platform-scoped requests.
- `AUTH_ACCESS_ROLE_GRANT_GROUP_ID`: separate group required in addition to the platform reviewer group to approve and grant a non-platform-admin role.

Platform-level reviewer operations require the configured group IDs in the verified Access JWT `groups` claim. Platform approval additionally requires the separate grant group; platform revocation requires the separate revoke group. Never configure these values from client input. Organization-scoped review can instead be delegated by an active organization owner/admin through the scoped delegation endpoint; that capability is checked against the live D1 delegation record and its expiry/revocation state. `platform_admin` and `super_admin` role requests cannot be approved through this endpoint.


- `AUTH_ACCESS_ROLE_REVOKE_GROUP_ID`: additional Access group required to revoke one exact assignment scope. Platform-level revocation requires both the reviewer group and this revoke group. An organization-scoped assignment may instead be revoked by a reviewer with an active `can_revoke` delegation for that exact organization. Global/resource revocations remain platform-only. Revocation does not delete historical assignment records or grant platform-admin privileges.


### Reviewer console prototype

The source prototype is `prototypes/role-review-console/index.html` and is deliberately excluded from the public GitHub Pages artifact. For a trial, host a controlled copy only behind the trusted Cloudflare Access application protecting the Worker API. The browser sends the existing Access session cookie (`credentials: include`); the page does not collect or persist bearer tokens. It is a UI only: all authorization is verified server-side using the configured platform Access groups or exact-organization delegation records. Validate same-site cookie and CORS behaviour in staging before use. Do not publish this page as an unrestricted administrative console.

### Automated backend and Worker HTTP tests

From the repository root, run:

```bash
python3 scripts/validate_backend.py
node scripts/test_worker_http.mjs
```

The HTTP contract suite imports the actual `backend/worker.js` module and invokes its exported `fetch` handler with signed test Access JWTs. A deterministic D1 test double captures prepared statements and batch composition. The suite covers authentication failures, malformed request handling, review-queue routing, grant-group separation, approval/rejection responses and audit-statement inclusion, self-revocation prevention, privileged-role revocation blocking, self-delegation prevention, capability dependency validation and expired-delegation rejection.

The D1 test double does not implement SQLite/D1 query execution, isolation, rollback or Cloudflare Access certificate infrastructure. Keep the existing SQLite migration/state-transition tests as complementary checks. Before production, add a D1-compatible integration environment (for example, a local Wrangler/D1 test database), exercise real migrations and multi-statement batch rollback behaviour, and run browser tests through a staging Cloudflare Access application.


### Sports data steward dashboard prototype

A restricted static dashboard is available at `sports-data-steward.html`. It reads the Worker URL entered by the operator (or supplied in the `sports-one-api` meta tag), uses the browser's Cloudflare Access session cookie, and calls the steward quality, source-verification and duplicate-review endpoints. The backend remains the authorization boundary: quality metrics require the steward group, verification requires the separate verification group, and duplicate decisions require the separate merge-review group. A successful page load does not imply that every queue permission is granted. The dashboard includes a source-rights queue and decision form, using the separate rights-review group; source registrants cannot review their own sources. No D1 data, identity information or API credentials are stored in the page. This is a prototype and is not usable until Worker deployment, D1 migrations, Access application/groups, allowed origins and API URL are configured and verified in staging. Do not expose it publicly or treat it as a deployed production admin console.
