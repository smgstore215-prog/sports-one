# SPORTS ONE — Role lifecycle implementation baseline

**Status:** Migrations `0003_role_lifecycle_and_permissions.sql` and `0004_organization_role_reviewer_delegations.sql`, self-service role requests, platform-group review/grant/revocation, organization-scoped reviewer delegation, and a restricted reviewer-console source prototype are implemented. Live Access/D1 staging validation and production IAM hardening remain outstanding.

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

A submitted or pending request grants no permission. The review and grant workflow is separately protected; organization membership alone does not grant reviewer capability.

## Implemented reviewer API slice

The Worker exposes a review queue and decision endpoint for platform reviewers and explicitly delegated organization reviewers:

| Method | Route | Behaviour |
|---|---|---|
| GET | `/api/admin/role-requests?status=pending` | List up to 100 requests for review; supported statuses are pending, approved and rejected |
| POST | `/api/admin/role-requests/{requestId}/review` | Approve or reject one pending request with an optional reviewer note |

Both routes require a verified Cloudflare Access JWT whose `groups` claim contains `AUTH_ACCESS_ROLE_REVIEW_GROUP_ID`. Approval additionally requires membership in the separately configured `AUTH_ACCESS_ROLE_GRANT_GROUP_ID`. Configure these as Cloudflare Access group UUIDs in Worker environment variables; never accept group IDs from request bodies.

Approval and rejection are performed in a single D1 batch. Approval rechecks that the applicant account is active, that an organization-scoped applicant still has active membership, and that the role has not already been assigned. It writes the role assignment, corresponding global/organization scope and audit event. Self-service approval is explicitly blocked for `platform_admin` and `super_admin`; those roles require a separately controlled break-glass process. Rejection writes the decision and audit event without assigning a role. Only pending requests can be decided. Reviewers cannot approve or reject their own requests.

This is a first reviewer workflow slice, not a complete production IAM system. Before production, configure and test Access groups, enforce reviewer separation-of-duties policy, validate reviewer UI against a protected staging Access/D1 environment, test D1 batch rollback/duplicate races against a staging D1 database, and validate organization reviewer delegation, expiry/revocation races, and staging D1 rollback tests. Do not apply migrations or deploy the Worker until an authorized release review.

### Scoped role revocation API

A separate endpoint supports revoking one exact assignment scope:

| Method | Route | Behaviour |
|---|---|---|
| POST | `/api/admin/role-assignments/revoke` | Revoke one active global, organization or resource scope |

The request body identifies `targetUserId`, `roleKey`, `scopeType`, the exact `scopeId` (empty string only for global scope), and an optional reason. It does not accept a broad "remove all roles" operation. Access requires both the reviewer group and the separately configured `AUTH_ACCESS_ROLE_REVOKE_GROUP_ID`. Reviewers cannot revoke their own assignment through this endpoint. `platform_admin` and `super_admin` remain outside this standard workflow. The scope update and conditional audit record run in one D1 batch. The parent role assignment is retained for history; the account role summary and authorization checks now require at least one unrevoked, unexpired scope and independently enforce membership, ownership and permissions. A later approved request for the same exact scope reactivates that scope with a fresh grant timestamp; a different organization scope remains independent.

### Organization-scoped reviewer delegation

Migration `0004_organization_role_reviewer_delegations.sql` adds an empty-by-default delegation table; it grants no reviewer access automatically.

An active organization owner or admin can POST to `/api/admin/organizations/{organizationId}/role-reviewers` to delegate a different active account. The body specifies `reviewerUserId`, boolean `canReview`, `canGrant`, `canRevoke`, and optional ISO expiry `expiresAt`. Set `active:false` to revoke the delegation. Grant/revoke capability cannot be enabled without review capability. Delegation changes and their audit records are written in one D1 batch.

Delegated reviewers see and decide only organization-scoped requests for the exact organization, and delegation can only be created or exercised while that organization is in the `verified` state. Pending, suspended and archived organizations cannot receive new reviewer delegations or use delegated review/grant authority. Platform reviewers may still reject pending requests for an unverified organization, but approval is blocked until the organization is verified. An active owner/admin can revoke an existing reviewer delegation while the organization is suspended or archived; this deactivation path is deliberately allowed so a dormant delegation cannot silently reactivate if the organization is later verified. New or renewed delegations remain blocked until verification. Approval requires `canGrant`; rejection requires `canReview`; delegated scoped revocation requires `canRevoke` and a currently verified organization. If an organization becomes pending, suspended or archived, its delegates immediately lose review, grant and revoke authority; an active owner/admin may still deactivate the delegation itself. Global requests and global/resource revocations remain platform-level operations. Delegated users cannot review their own requests. Platform reviewers continue to require the Cloudflare Access reviewer group, with the separate grant and revoke groups retained for platform-level approval and revocation. Every decision rechecks active delegation, expiry and the delegator's current active owner/admin membership in the database query/update itself, so a revoked/expired delegation or a former owner/admin's delegation cannot be used after the check.

### Reviewer console prototype

The source prototype at `prototypes/role-review-console/index.html` provides a restricted browser console for the implemented reviewer endpoints. It can load pending/approved/rejected requests, submit approval/rejection with a reviewer note, and revoke one exact role scope. It is deliberately excluded from the public GitHub Pages artifact and public demo navigation.

The page uses browser credentials for the protected API session, does not ask for or store an Access token, and keeps no application state in local storage. It is only an interface: all reviewer, grant and revoke authorization remains enforced by the Worker using verified Access JWT group claims. To trial it, host a controlled copy behind the same trusted Cloudflare Access application as the API; do not publish it as an unrestricted admin tool. It has not been validated against a live Access/D1 staging environment.

## Required API lifecycle (next implementation slice)

1. Authenticated user submits a request for a known role through the self-service API above. The server derives the user ID from the verified Access identity; never accept a caller-supplied user ID.
2. Organization-scoped requests require an existing organization and an eligible membership/invitation workflow. A request itself grants no access.
3. The review queue is available to a platform reviewer group or a reviewer explicitly delegated by an active organization owner/admin for that exact organization. Reviewer authority is never inferred from a client field or ordinary role name.
4. Approval and assignment creation occur in one database transaction/batch with an audit event. The assignment must include its scope and optional expiry. Organization-scoped review/grant/revoke capability is rechecked against a non-revoked, unexpired delegation.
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
