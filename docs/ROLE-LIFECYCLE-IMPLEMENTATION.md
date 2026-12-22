# SPORTS ONE — Role lifecycle implementation baseline

**Status:** Database foundation added in migration `0003_role_lifecycle_and_permissions.sql`. This is not yet an exposed role-management API or a production authorization gate.

## What this migration adds

- Canonical role definitions for all 17 account roles. Definitions do not assign roles to users.
- A role request queue with global or organization scope, evidence reference, applicant note, reviewer, decision, timestamps and reviewer note.
- A partial unique index preventing duplicate pending requests for the same user, role and organization.
- A permission registry and explicit role-to-permission mapping.
- Scoped role-assignment metadata with optional expiry and revocation timestamps. Global scope uses a non-null empty scope key so its composite primary key prevents duplicate global assignments; organization/resource scopes require a non-empty scope ID.
- Least-privilege self-service permission seeds only. Sensitive, guardian, reviewer, admin and super-admin permissions are deliberately not granted by default.

## Required API lifecycle (next implementation slice)

1. Authenticated user submits a request for a known role. The server derives the user ID from the verified Access identity; never accept a caller-supplied user ID.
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
- Do not expose production role-management actions until authenticated API handlers, delegated reviewer authorization, audit writes and negative authorization tests are complete.
- Apply this migration only after reviewing it against the deployed D1 database and taking the normal backup/rollback precautions.
