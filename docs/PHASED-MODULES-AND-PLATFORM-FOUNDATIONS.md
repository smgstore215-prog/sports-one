# SPORTS ONE — Phased Modules & Platform Foundations

**Status:** Approved planning and delivery-control specification. This document adds sequencing and missing foundational capabilities without cancelling any previously approved SPORTS ONE scope.

## 1. Modules to retain, but not front-load

These modules remain part of SPORTS ONE. Their later delivery is a dependency and risk decision, not a reduction in product scope.

| Phase | Modules / capabilities | Why they are not first-release work | Entry gate |
|---|---|---|---|
| Phase 2 | Athlete Digital Passport enhancements; Talent Scouting & Recruitment; Advanced Sports Analytics | Depend on trusted identity, verified source data, canonical athlete/event IDs, consent and sufficient coverage. | Identity/role controls, FOUND-01/02, consent and source coverage |
| Phase 2 | Team Management; Referee & Officials Management; Tournament Management Pro | Require organization tenancy, invitations, permission lifecycle, audit and operational workflows. | Organization roles, authorization, audit and verified competition data |
| Phase 2 | Facility Booking; Ticketing & Venue Experience | Depend on provider onboarding, availability/seat inventory contracts, cancellations, refunds and support. | Verified providers, FOUND-05/08 and signed operational contracts |
| Phase 2 | Scholarships & Education Pathways; Sports Volunteering | Need authoritative sources, expiry/review dates, eligibility rules and application support. | Verified source register and support workflow |
| Phase 2 | Fan Loyalty & Membership enhancements | Depend on a common identity and entitlement model, fraud controls and reliable finance records. | Identity, entitlement engine, FOUND-08 |
| Phase 3 | Smart Wearables Integration | Device permissions and sensitive activity data create privacy/security obligations. | Explicit opt-in, granular scopes, revocation, retention and provider review |
| Phase 3 | AI Video Performance Analysis | Requires video rights, participant consent, secure storage/deletion, compute-cost controls and careful performance claims. | Rights, consent, secure media pipeline and human-review policy |
| Phase 3 | Injury Rehabilitation & Recovery | Health-adjacent advice must not replace clinical care and requires specialist oversight. | Qualified clinical review, referral/escalation and sensitive-data safeguards |
| Phase 3 | Sports Nutrition & Diet Planning | Individualised diet guidance may be high-risk; content requires qualified review and safe boundaries. | Accredited dietitian review and escalation process |
| Phase 3 | Sports Psychology & Mental Wellness | Sensitive wellbeing content requires qualified oversight, crisis pathways and privacy safeguards. | Qualified review, crisis/escalation policy and privacy controls |
| Phase 3 | Sponsorship & Brand Partnerships; expanded Marketplace | Require verified counterparties, contracts, disclosures, payouts, tax, disputes and fraud operations. | Seller/brand verification, FOUND-05/08 and legal review |
| Phase 3 / market gate | International discovery and country-specific commerce | Australia is the active discovery market; each additional market has distinct data, legal, tax and provider dependencies. | Explicit Australian acceptance and market launch review |

**Do not defer:** security, identity authorization, privacy/consent, child safeguarding, reporting and appeals, accessibility, data provenance, data quality, backups, service monitoring, Australia-first taxonomy and honest live-data labels. These are release foundations, not premium add-ons.

## 2. Required missing foundations

| ID | Foundation | Required outcome | Priority |
|---|---|---|---|
| FOUND-01 | Unified Sports Data System | Canonical IDs, aliases, source mappings, deduplication, audited merge/split and stable identifiers for sports, clubs, teams, people, venues and competitions. | P0 |
| FOUND-02 | Sports Data Quality & Coverage Dashboard | Provenance, checked date, confidence, verification state, freshness, missing-field queues and coverage by sport and Australian geography. | P0 |
| FOUND-03 | Unified Search Foundation | One Australia-first search across sports, clubs, teams, venues, governing bodies, competitions, events, coaches and athletes. | P1 |
| FOUND-04 | Australian Location & Map Discovery | Verified state/council/suburb/distance filters, accessible list alternative and privacy-safe location handling. | P1 |
| FOUND-05 | Customer Support & Complaints Centre | Case intake, case ID/status, escalation, response targets, appeals, knowledge base and audit. | P1 |
| FOUND-06 | Trust, Safety & Moderation Centre | Report/block/mute, moderation queues, evidence controls, appeals, safeguarding escalation and verified organisation/adult workflows. | P0 |
| FOUND-07 | Data Privacy & Consent Centre | Purpose-based consent, guardian controls, access/export/deletion, retention and connected-device permission management. | P0 |
| FOUND-08 | Finance Reconciliation & Ledger | Separate orders, payments, refunds, provider fees, taxes, payouts and entitlement ledger; idempotent reconciliation. | P1; hard gate for real payments |
| FOUND-09 | Service Health & Operations Monitoring | Provider/API health, stale data, queue/job failures, alerts, backups/restore evidence, incident runbooks and service status. | P0 |
| FOUND-10 | Accessibility & Localization System | WCAG 2.2 AA target, keyboard/screen-reader checks, captions, accessible forms, reviewed translations and locale-aware formatting. | P0 |

## 3. Dependency order

1. FOUND-01 canonical data identities.
2. FOUND-02 provenance, quality and coverage reporting.
3. FOUND-03 search and FOUND-04 map/list discovery using verified records.
4. FOUND-06 safety and FOUND-07 privacy before community, junior-facing, public-person and wearable features.
5. FOUND-05 support before broad public participation or paid services.
6. FOUND-08 reconciliation before real payment, refund or payout launch.
7. FOUND-09 monitoring and FOUND-10 accessibility/localization throughout every phase.

## 4. First implementation slice

Start with Australia-first directory reliability:
- define canonical entities and source provenance without changing or deleting existing club records;
- add a quality/coverage report that distinguishes missing metadata from structural errors;
- map existing sports taxonomy and club listings to stable IDs/aliases incrementally;
- keep international discovery disabled;
- preserve the existing read-only audit and all current regression tests.

## 5. Release and scope controls

- The 20 approved additional sports modules and three restored live-sports services remain in the master scope.
- Phase assignment is not a deletion, downgrade or promise of a delivery date.
- Do not mark provider-dependent capabilities complete without a documented agreement, permitted data use and verified integration.
- Do not enable real payments until provider contracts, server verification, signed webhooks, approved prices/terms, refunds, tax/legal and app-store policy checks pass.
- Keep PR #4 draft/open and do not deploy to production without explicit approval.
