# SPORTS ONE — Development Roadmap

This roadmap is a planning baseline, not a claim that the listed work has already shipped. The mandatory no-omission checklist is [FEATURE-COVERAGE-REGISTER.md](FEATURE-COVERAGE-REGISTER.md); every service, role and cross-cutting requirement in that register remains in scope unless an approved change is recorded.

## Workstream 0 — Repository and product baseline
- Preserve the existing public homepage and sports discovery work.
- Maintain one source of truth in docs/MASTER-PRODUCT-SCOPE-v1.1.md.
- Keep new UI work isolated in a prototype directory until integrated and reviewed.
- Add issue tracking, acceptance criteria and CI checks before production changes.

## Workstream 1 — UX and application foundation
- Confirm design tokens, responsive breakpoints, navigation and accessibility.
- Build splash, welcome, registration, login, onboarding and SPORTS ONE ID flows.
- Build field/sports/level/goals/language selection.
- Build personalized dashboard and responsive web shell.
- Add loading, empty, error, offline and permission-denied states.

## Workstream 2 — Identity and personalization backend
- Authentication, email/mobile verification, OTP, secure sessions and refresh-token rotation.
- User profile, fields, sports preferences, level, goals and language APIs.
- Role-based authorization separated from personalization.
- Database migrations, validation, audit logs and automated tests.

## Workstream 3 — Core sports ecosystem
- Sports taxonomy, rules, skills, equipment and knowledge.
- Courses, learning progress, coaches, academies and athlete profiles.
- Training plans, fitness and community foundations.

## Workstream 4 — Live sports
- Select and contract licensed provider(s); document sport/competition/territory coverage.
- Integrate scores, match centre, commentary and match updates.
- Add caching, provider health checks, freshness labels, fallbacks and notification preferences.
- Test data accuracy, latency, load and provider outage behaviour.
- Keep sample/demo data unmistakably labelled until production data is connected.

## Workstream 5 — Professional sports network
- Athlete Passport, scouting, analytics, wearables and AI video analysis.
- Team management, facilities, officials and tournament operations.
- Ticketing and venue workflows.

## Workstream 6 — Athlete welfare and inclusion
- Recovery, nutrition, psychology and professional directories.
- Safeguarding and reporting workflows.
- Adaptive/inclusive sports and accessible facility information.
- Privacy and consent reviews for health, child and biometric-adjacent data.

## Workstream 7 — Global business ecosystem
- Scholarships, sponsorship, fan loyalty and volunteering.
- Anti-doping and sports ethics education.
- Marketplace, payments, subscriptions, refunds and country-specific tax operations.

## Workstream 8 — Admin, QA and launch
- Admin CMS, taxonomy, provider configuration, moderation and verification.
- Localization, accessibility, security and performance testing.
- Observability, backups, incident response and disaster recovery.
- Staged beta, acceptance testing, release readiness and handover.

## Release gates
A feature is complete only when its UX, API, data source, permissions, tests, monitoring, documentation and support process are verified. Live sports additionally requires provider rights and explicit freshness/coverage labels.


## Coverage and change control
- Use `docs/FEATURE-COVERAGE-REGISTER.md` as the complete service-by-service checklist, including the existing repository baseline, all core capabilities, the three restored live-sports services, all 20 approved additional modules, user roles and platform-wide requirements.
- Use `docs/ROLE-PERMISSION-MATRIX.md` as the authorization design reference for multi-role accounts, organization-scoped access, guardian/child protections and admin controls.
- Link every register row to a tracked issue/epic and acceptance evidence before implementation begins.
- Update the register whenever a feature is designed, implemented, tested, deployed or blocked by a dependency. Keep prototype, foundation, partial and production states distinct.
- Never remove a capability silently. Scope changes require a documented decision and impact review.


## Latest implementation checkpoint — Account onboarding UX

- Added `prototypes/account-onboarding/index.html` with a responsive welcome, sign-in/create-account entry, multi-role selection, personalization and review journey.
- Linked the prototype from the integrated demo hub.
- Added a README that clearly marks the flow as non-production and prohibits entering real credentials or personal data.
- This advances the UX prototype only. No identity provider, OTP, account creation, session, consent record or guardian verification is connected.
- Next engineering gate: agree the production identity provider and account lifecycle requirements, then implement server-backed registration/sign-in/recovery and end-to-end tests without weakening the existing Cloudflare Access API boundary.


## Latest QA checkpoint — Account onboarding prototype

- Added `scripts/validate_onboarding.py` to check the five-step flow, core controls, duplicate IDs, associated form labels, accessible selection/status states and the absence of browser persistence/network submission APIs.
- Integrated the onboarding checks into `scripts/validate_backend.py`, so the existing validation entry point runs both backend checks and onboarding prototype checks.
- Corrected the prototype's review-confirmation checkbox label association.
- These are static source checks, not a substitute for real browser, assistive-technology or identity-provider testing. Run `python3 scripts/validate_backend.py` in CI and record the result before merge.


## Workstream 9 — Membership, subscriptions and commerce (newly approved)
- Product catalogue and versioned plan/feature/entitlement matrix for Free, PLUS, PRO, COACH, CLUB, ORGANISATION and FAMILY.
- Store, plan comparison, product detail, one-time purchases and transparent checkout states.
- Purchase Dashboard, subscriptions, memberships, payment history, receipts and invoices.
- Provider selection and contracts, server-side verification, signed/idempotent webhooks and transaction ledger.
- Subscription lifecycle, refunds/disputes, entitlement engine and cross-platform access.
- Family/gift/junior protections and Coach/Club/Organisation billing.
- Admin catalogue, finance, support, audit, reconciliation and business analytics.
- Australian consumer, privacy, GST, payment-provider and Apple/Google policy review before real payments.

See [MEMBERSHIP-SUBSCRIPTION-PAYMENT-SPEC.md](MEMBERSHIP-SUBSCRIPTION-PAYMENT-SPEC.md) and track every unfinished task in [PENDING-WORK-CONTINUITY-REGISTER.md](PENDING-WORK-CONTINUITY-REGISTER.md). Payment provider selection, real billing and paid entitlements remain blocked until the stated launch gates pass.


## Workstream 10 — Platform foundations and Australia-first data reliability (newly prioritised)

Deliver these foundations before scaling professional, community and commerce modules:
1. Unified Sports Data System: canonical identifiers, aliases, source mapping, deduplication and audited merge/split.
2. Sports Data Quality & Coverage Dashboard: provenance, verification dates, confidence, freshness, missing-data queues and per-sport/state coverage.
3. Unified Search Foundation: Australia-only search across sports, clubs, teams, venues, organisations, events and people.
4. Australian Location & Map Discovery: verified geography, filters, accessible list alternative and privacy-safe location handling.
5. Customer Support & Complaints Centre: case intake, status, escalation, appeals and audit.
6. Trust, Safety & Moderation Centre: report/block, moderation, safeguarding, verified adults/organisations and appeals.
7. Data Privacy & Consent Centre: granular consent, guardian controls, export/deletion and retention workflows.
8. Finance Reconciliation & Ledger: transaction/refund/fee/tax/payout/entitlement reconciliation before live billing.
9. Service Health & Operations Monitoring: provider/API freshness, alerts, backups, incident runbooks and service status.
10. Accessibility & Localization System: WCAG 2.2 AA practices and reviewed translation/localization from the first release.

See [FEATURE-COVERAGE-REGISTER.md](FEATURE-COVERAGE-REGISTER.md) for FOUND-01 through FOUND-10 acceptance criteria and [PENDING-WORK-CONTINUITY-REGISTER.md](PENDING-WORK-CONTINUITY-REGISTER.md) for the ongoing task checklist.

## Phased module delivery — no scope removal

- **Phase 1 / foundation:** Australia-first discovery, canonical sports data, provenance/quality, identity and authorization, privacy, safeguarding, support, accessibility, monitoring and core directory/search.
- **Phase 2:** Athlete Passport/scouting/analytics, team and competition operations, facility/ticketing workflows, scholarships/volunteering and membership enhancements once dependencies are met.
- **Phase 3:** Wearables, AI video analysis, health/wellbeing specialist modules, sponsorship and expanded marketplace, only after provider, professional, legal, safety and operational gates pass.
- International discovery remains disabled until Australian discovery is complete and explicitly accepted. Phase labels do not cancel any of the 20 approved modules or three restored live-sports services.
