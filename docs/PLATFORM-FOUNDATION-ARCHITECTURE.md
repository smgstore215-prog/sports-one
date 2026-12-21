# SPORTS ONE — Platform Foundation Architecture

**Status:** Initial account API and D1 migration are implemented on the feature branch. Cloudflare Access, D1 and production deployment are not configured or verified.

## Repository reality

The current public experience is a static HTML site. The repository also contains a Cloudflare Worker gateway for football data and club enquiries, plus a D1-backed enquiry workflow requiring separate Cloudflare configuration. The dashboard personalization prototype is client-side only. The Worker is not yet a general account API.

## Delivery strategy

Keep the existing public site working while introducing backend capabilities in small, reviewable slices. For the first account slice, Cloudflare Workers + D1 is the lowest-friction option because it matches the current backend. Revisit a dedicated NestJS/PostgreSQL service only when richer transactions, search, analytics or messaging justify the operational cost.

## Identity and onboarding

1. Authenticate through a maintained OIDC provider; do not implement password storage or custom cryptography in the Worker.
2. Validate issuer, audience, signature, expiry and subject on every authenticated request.
3. Create the server-side user from the verified identity; never trust a browser-supplied user ID.
4. Collect display name, preferred language, primary field, multiple sports, skill level and goals.
5. Make personalization optional, editable and deletable through a documented privacy process.
6. Store consent separately with policy version and timestamp. Onboarding completion is not consent.

## Authorization model

- RBAC grants broad capabilities through explicit role assignments.
- Organization membership scopes permissions to a club, academy, team or other organization.
- Ownership and resource-level checks protect private records.
- Guardian access requires a verified guardian-child relationship and age-appropriate policy checks.
- A selected sport, primary field or profile label never grants permission.
- Admin actions must be server-authorized and audited.

## Proposed API contract

All routes are versioned under /api/v1. Authenticated routes require a verified bearer token.

| Method | Route | Purpose |
|---|---|---|
| GET | /api/v1/me | Authenticated user's safe profile |
| PATCH | /api/v1/me | Update permitted profile fields |
| GET | /api/v1/me/preferences | Read personalization |
| PUT | /api/v1/me/preferences | Replace field, sports, level, goals and language |
| GET | /api/v1/me/roles | Read roles and scoped memberships |
| GET | /api/v1/me/consents | Read consent history |
| POST | /api/v1/me/consents | Record a versioned consent decision |
| GET | /api/v1/organizations/:id/members | List members with organization permission |
| POST | /api/v1/organizations/:id/invitations | Invite members with management permission |

Use strict writable-field allowlists, bounded payloads, schema validation, rate limits, request IDs and consistent errors. Role assignments and organization membership changes must not be writable through profile/preferences endpoints.

## Implemented account API slice

The feature branch now includes an Access-JWT-verified Worker account slice: `GET /api/v1/me`, `GET /api/v1/me/preferences`, `PUT /api/v1/me/preferences`, and `GET /api/v1/me/roles`. First verified sign-in provisions the server-side user using the identity issuer and subject. Preferences are validated, saved to D1, and accompanied by a security audit event. Migration `backend/migrations/0002_platform_foundation.sql` creates the supporting tables. These routes remain unavailable until the D1 migration is applied and a Cloudflare Access application protects `/api/v1/*` with matching `AUTH_ACCESS_TEAM_DOMAIN` and `AUTH_ACCESS_AUD` Worker variables.

The current slice does not implement consumer sign-up UX, account recovery, role granting, organization invitations, guardian verification, consent-management screens, account deletion/export, or end-to-end browser session testing.

## Data model

The companion SQL file at backend/schema/platform-foundation.sql proposes tables for users, preferences, role definitions/assignments, organizations, memberships, guardian links, consent records and security audit events. It is intentionally separate from the existing club-enquiry schema. Before applying it, reconcile with existing D1 migrations, decide identity-provider subject mapping, and test against a disposable database.

## Privacy and safeguarding

- Collect only data needed for a defined feature.
- Treat date of birth, guardian links, health-related information, wearable data and video uploads as sensitive.
- Keep health, wearable and video consent distinct from general terms/privacy acceptance.
- Do not store medical records or raw wearable/video payloads in this first account slice.
- Define retention, export, correction and deletion workflows before account launch.
- Keep secrets in Worker secrets; never commit tokens or identity-provider private keys.
- Apply least privilege, administrator MFA, audit logging and incident response.

## Production acceptance gates

- OIDC issuer/audience/signature/expiry verification has automated positive and negative tests.
- Users can update only their own profiles and preferences.
- Sport preferences cannot grant coach/admin/official permissions.
- Cross-organization access is denied by default.
- Unverified guardian links cannot expose child data.
- Consent changes are append-only and policy-versioned.
- Rate limiting, origin policy, monitoring and backup/restore are verified.
- Privacy notice, retention schedule, support contact and deletion process are published for the launch jurisdiction.

## Not included

This design does not create an identity-provider tenant, production secrets, deployed Worker, D1 database, mobile app or live sports provider contract. Those require account-owner configuration, credentials, legal review and deployment verification.
