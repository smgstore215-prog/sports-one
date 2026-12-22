# SPORTS ONE — Role, Permission & Organization Access Matrix

**Status:** Authorization design baseline for implementation. It does not grant permissions by itself. Enforce every permission server-side; hiding a button or selecting a role in onboarding is not authorization.

## 1. Authorization model

Resolve access from the intersection of:
1. Verified authenticated account.
2. Active role assignment with the required permission.
3. Resource ownership or active organization membership for the target resource.
4. Resource state, consent, age/safeguarding and applicable policy checks.
5. Explicit approval for sensitive actions.

Deny by default. A user may hold several roles. A role request is pending until verified/approved. A role can be suspended or revoked without deleting the user's account. Never infer a role from selected sports, primary field, profile text or email domain.

## 2. Role catalogue

| Role | Typical scope | Verification / approval |
|---|---|---|
| Visitor | Public sports discovery, public news and public event information | None; restricted public access |
| Athlete / player | Own athlete profile, passport, training, applications and own performance data | Email/phone verification; additional evidence for verified passport claims |
| Parent / guardian | Only linked minor accounts and explicitly granted family actions | Verified guardian identity and relationship; safeguarding review |
| Fan / supporter | Public content, follows, favourites, membership and ticket purchases | Standard account verification for transactions |
| Coach / trainer | Own coaching profile, assigned athletes/teams and approved training resources | Qualification / identity checks where advertised as verified |
| Academy / school | Own organization profile, coaches, programs and enrolled athlete records | Organization and representative verification |
| Club / team manager | Assigned club/team rosters, fixtures, attendance and communications | Organization membership and explicit manager grant |
| Event / tournament organizer | Events owned or assigned to organizer organization | Organization verification and event-scoped permissions |
| Referee / match official | Own credentials, availability and assigned fixtures | Qualification and identity checks |
| Sports professional / specialist | Own professional profile and opted-in appointments/referrals | Professional credential checks where regulated/claimed |
| Facility / service provider | Own listings, availability, bookings and service staff | Business/facility verification |
| Marketplace seller / business owner | Own seller catalogue, orders, fulfilment and disputes | Seller/business onboarding and payment-provider checks |
| Advertiser / sponsor / brand partner | Own campaigns, approved partnership proposals and billing | Business verification, policy review and campaign approval |
| Volunteer | Own volunteer applications and assigned event tasks | Event-specific checks; additional child-safety checks where required |
| Moderator / support agent | Assigned reports, moderation queues and support cases | Staff identity, training, least-privilege grant and audit |
| Platform administrator | Explicitly delegated platform operations | Strong authentication, approval, least privilege and immutable audit trail |
| Super administrator | Break-glass platform control only | Restricted small group, step-up authentication, dual control and alerting |

## 3. Permission families

- profile.read.public, profile.read.self, profile.update.self
- athlete.passport.read.self, athlete.passport.update.self, athlete.passport.verify
- preferences.read.self, preferences.update.self
- organization.read, organization.update.owned, organization.members.manage
- team.roster.read.assigned, team.roster.manage.assigned, team.schedule.manage.assigned
- training.plan.read.self, training.plan.manage.assigned
- event.read.public, event.manage.owned, event.registration.manage.owned
- match.assignment.read.self, match.assignment.manage.owned
- facility.listing.manage.owned, facility.availability.manage.owned, booking.manage.owned
- marketplace.catalog.manage.owned, order.read.owned, order.fulfil.owned
- payment.read.owned, refund.request.owned, refund.approve.delegated
- content.create, content.moderate.assigned, report.review.assigned
- user.verify.delegated, role.assign.delegated, role.revoke.delegated
- admin.configuration.manage.delegated, audit.read.delegated
- healthdata.read.self, healthdata.share.explicit-consent, guardian.childdata.read.verified-link

Permissions are illustrative stable identifiers. Implement an explicit registry and role-to-permission mapping; do not treat this document as an executable ACL.

## 4. Sensitive resource rules

| Resource | Mandatory rule |
|---|---|
| Minor's profile and activity | Verified guardian relationship, child age policy, least-privilege and child-safety review |
| Health, recovery and nutrition records | Explicit purpose-specific consent; access limited to the user and expressly authorized professionals |
| Wearable data | Per-provider connection consent, visible sync status, disconnect and deletion controls |
| Video uploads and analysis | Uploader ownership, subject consent, private-by-default storage, retention/deletion and restricted sharing |
| Athlete scouting | Athlete/guardian opt-in, visibility controls, verified recruiter and anti-harassment/reporting controls |
| Organization roster | Active membership plus team/organization-scoped permission |
| Payments and refunds | Transaction ownership, provider verification and delegated approval thresholds |
| Admin and audit data | Separate staff role, step-up authentication, reason capture and immutable audit |
| Live data and editorial media | Provider/content rights and display permissions by territory and competition |

## 5. Role lifecycle

1. User requests an additional role and supplies only required evidence.
2. Request is stored as pending; no elevated permission is granted.
3. Authorized reviewer checks identity, organization, qualifications and safeguarding requirements.
4. Approval creates a scoped role assignment with actor, timestamp, evidence reference, expiry/review date and audit event.
5. Organization membership is separately accepted/invited and scoped to the organization.
6. Role or membership changes are audited; suspension/revocation takes effect immediately.
7. Periodic re-verification and expiry jobs remove stale access.

## 6. API and implementation requirements

- Every write endpoint checks permission, ownership and organization scope server-side.
- Avoid trusting client-supplied userId, role, organizationId, isAdmin or verified flags.
- Resolve the principal only from the verified identity assertion/session.
- Return only the minimum fields needed by each role.
- Add tests for unauthenticated, wrong-role, wrong-organization, revoked membership, expired role, guardian-not-verified and owner mismatch cases.
- Audit grants, revocations, verification decisions, sensitive reads and administrative writes.
- Keep role administration separate from profile preference endpoints. Preference APIs must never grant a role.

## 7. Release gate

Do not expose role-specific production actions until the role registry, permission mapping, server-side guards, scoped queries, audit records, verification workflows and negative authorization tests are implemented. The existing account API's roles read endpoint is not a role-management system.
