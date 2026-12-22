# SPORTS ONE — Role lifecycle implementation baseline

**Status:** Migration `0003_role_lifecycle_and_permissions.sql` and a limited self-service request API are implemented. Reviewer decisions, role grants/revocation and production authorization gates are not implemented.

## What this migration adds

- Canonical role definitions for all 17 account roles. Definitions do not assign roles to users.
- A role request queue with global or organization scope, evidence reference, applicant note, reviewer, decision, timestamps and reviewer note.
- A partial unique index preventing duplicate pending requests for the same user, role and organization.
- A permission registry and explicit role-to-permission mapping.
- Scoped role-assignment metadata with optional expiry and revocation timestamps. Global scope uses a non-null empty scope key so its composite primary key prevents duplicate global assignments; organization/resource scopes require a non-empty scope ID.
- Least-privilege self-service permission seeds only. Sensitive, guardian, reviewer, admin and super-admin permissions are deliberately not granted by default.

## Implemented self-service API slice

All routes require the verified Cloudflare Access identity and derive the user ID server-side. The client cannot submit or override a user ID.

| Method | Route | Behaviour |
|---|---|---|
| GET | `/api/v1/me/role-requests` | Return up to 100 requests belonging to the signed-in user |
| POST | `/api/v1/me/role-requests` | Submit a request for a known role; pending duplicate requests are rejected by the database unique index |
| POST | `/api/v1/me/role-requests/{requestId}/cancel` | Cancel only the caller's own pending request |

The create body accepts `roleKey`, `scope` (`global` or `organization`), optional `organizationId`, `evidenceReference` and `applicantNote`. Organization-scoped requests require an active membership in that organization. Requests for already-assigned roles are rejected. Create and cancellation actions write audit events. Cancellation sets the terminal status and review timestamp required by the schema; it does not assign or remove any role.

**Important limits:** There is no reviewer queue or approve/reject endpoint, no delegated reviewer authorization, and no role assignment/revocation API. A submitted or pending request grants no permission. The self-service endpoints are a request-intake slice only and must not be treated as a complete authorization system.

## Required API lifecycle (next implementation slice)

1. Authenticated user submits a request for a known role through the self-service API above. The server derives the user ID from the verified Access identity; never accept a caller-supplied user ID.
2. Organization-scoped requests require an existing organization and an eligible membership/invitation workflow. A request itself grants no access.
3. The review queue is available only to a separately delegated reviewer. Reviewer authority must not be inferred from a client field or ordinary role name.
4. Approval and assignment creation occur in one database transaction/batch with an audit event. The assignment must include its scope and optional expiry.
5. Rejection, cancellation, expiry and revocation are explicit state transitions. Rejected/cancelled requests do not create assignments.
6. Every protected resource query checks active assignment, permission mapping, scope, organization membership, ownership, resource state and relevant consent/safeguarding rules.
7. All review and grant/revoke actions are audited. Add negative tests for wrong role, wrong organization, revoked/expired assignment, self-approval, duplicate pending request and user-ID spoofing.

## Safety and release boundary

- The migration intentionally does not grant elevated roles to existing accounts.
- A pending request is not an entitlement.
- Organization membership and role assignment are separate checks.
- Guardian, health, wearable, scouting, payment and administrative access require additional policy and consent gates.
- Do not expose production role-management decisions or grants until delegated reviewer authorization, atomic review/grant handling, audit writes and negative authorization tests are complete.
- Apply this migration only after reviewing it against the deployed D1 database and taking the normal backup/rollback precautions.
