# SPORTS ONE — Master Pending Work & Continuity Register

**Purpose:** Preserve unfinished work across development sessions. This is a living checklist; do not delete an item because a new feature is approved. Update status only with repository evidence, tests or an explicit decision.

**Operating rules**
- Continue on `feature/sports-one-master-scope-ui-v1`; PR #4 remains draft/open until explicit merge approval.
- Keep Discover Sports Australia-only until Australian coverage review and acceptance. No international discovery rollout before that gate.
- Do not claim a prototype, document, schema or unconfigured Worker is production-ready.
- Do not connect undocumented or unlicensed sports/payment endpoints.
- Update this register and `docs/FEATURE-COVERAGE-REGISTER.md` when work changes state.
- Preserve every prior roadmap module and the Smart Hybrid Auto-Update work.

## A. Immediate continuity and PR controls

- [ ] Confirm CI workflow runs for current PR head and record actual results; previous checkpoints had pending/no confirmed runs.
- [ ] Run the complete repository validation suite on the latest feature head; fix regressions without removing existing coverage.
- [ ] Review PR #4 changed files, security boundaries, README accuracy and deployment instructions.
- [ ] Keep PR #4 draft and unmerged until user explicitly authorises merge.
- [ ] Reconcile documentation counts and status claims against current source (sports categories, club records, feature modules); do not carry stale numbers forward.
- [ ] Keep the integrated demo and GitHub Pages deployment workflow intact; verify deployment only from actual workflow evidence.

## B. Australia-first Discover Sports — highest ongoing priority

- [ ] Complete canonical taxonomy and alias/variant review across team, individual, Olympic, Paralympic, indoor, outdoor, aquatic, combat, motor, winter, traditional and adaptive/inclusive sports.
- [ ] For every sport, record national body, state/territory body, recognition/relationship type and official source.
- [ ] Continue state/territory governance registers beyond existing Victoria, NSW and Queensland starter registers; verify identity, jurisdiction, aliases and source dates.
- [ ] Finish national/state association mapping and cross-check against ASC and official government directories.
- [ ] Expand local club discovery across all Australian states and territories, sport by sport and council by council.
- [ ] Research Cardinia Shire council club leads; verify locality, organisation type, official contact and duplicate status before importing. The research queue is not imported data.
- [ ] Improve club records with missing public contact/location metadata only from official/public sources; never infer missing phone, email, address or URL.
- [ ] Deduplicate club, venue, parent organisation and affiliated-team identities without merging unrelated entities.
- [ ] Add source URL, source organisation, checked date, geography evidence and confidence/provenance to imported records.
- [ ] Expand competition-source mapping for every sport; document fixture/results availability, rights, territory and update frequency.
- [ ] Build per-sport coverage dashboard showing taxonomy, governing bodies, clubs, competitions, people, results, news/media, participation and data freshness.
- [ ] Review Australian completeness and obtain explicit acceptance before international Discover Sports rollout.

## C. Sports directory and club directory quality

- [ ] Verify current directory category counts and test all search/filter combinations.
- [ ] Create dedicated sport hubs incrementally where verified source/data coverage supports them; existing football, cricket, basketball and tennis hubs are not proof of coverage for all sports.
- [ ] Maintain pagination, no-results/reset states, accessibility and responsive behaviour.
- [ ] Continue read-only club directory audit; distinguish hard structural errors from missing-data warnings.
- [ ] Add source-backed records only after identity, region, organisation type and duplicate review.
- [ ] Verify join/trial enquiry workflow only after Cloudflare Worker, D1 and API base URL are configured; email fallback is not a completed registration.

## D. Governance and organisation identity

- [ ] Verify Victoria and NSW source transcriptions and resolve ambiguous/misspelled names.
- [ ] Extend Queensland register from initial source extraction to a fully reviewed identity/relationship register.
- [ ] Add remaining state/territory registers with source and effective-date metadata.
- [ ] Distinguish government funding, formal recognition, peak-body membership, Play On/provider eligibility, club affiliation and data-feed rights.
- [ ] Verify official names, legal/trading names, national/state branch relationships and official websites before production import.

## E. Smart Hybrid Auto-Update and live sports

- [ ] Preserve `assets/js/smart-updates.js`, its architecture document and regression test.
- [ ] Expand tests for ETag/304, errors, abort/timeout, hidden/visible tabs, offline/online, retry/backoff and selective component refresh.
- [ ] Inventory each page/component that should use Smart Updates; integrate only where a real documented API contract exists.
- [ ] Define provider-neutral schemas and freshness/coverage states for each sport.
- [ ] Secure provider rights/contracts and competition/territory coverage for scores, commentary and match updates.
- [ ] Do not claim universal live feeds; current feeds remain limited/provider-dependent.
- [ ] Keep sample, scheduled, completed, delayed, live and unavailable states visually distinct.

## F. Account, identity, roles and staging

- [ ] Complete production identity provider decision and consumer registration, sign-in, verification, OTP, recovery and secure session lifecycle.
- [ ] Complete organization invitations, membership acceptance and role request/review lifecycle.
- [ ] Complete verified guardian linking, child consent and age-aware controls.
- [ ] Complete consent UI, account export/deletion and privacy workflows.
- [ ] Configure isolated Cloudflare staging Access application and separate D1 database.
- [ ] Apply migrations and run real D1 batch rollback/isolation tests.
- [ ] Run browser-level Access JWT and authorization checks; deterministic D1 test doubles do not replace real staging tests.
- [ ] Confirm least-privilege platform/organisation reviewer, grant, revoke and break-glass controls.
- [ ] Deploy nothing to production until staging and security gates pass.

## G. Membership, Subscription Store and Payment Management — newly approved full scope

- [ ] Add complete product catalogue and versioned plan/feature matrix: Free, PLUS, PRO, COACH, CLUB, ORGANISATION and FAMILY.
- [ ] Add Store categories and one-time digital products, event/tournament passes, coaching and training products, reports, certificates, content, tickets/merchandise where supported.
- [ ] Add plan comparison, product detail, pricing, checkout states and transparent terms.
- [ ] Add Purchase Dashboard: overview, subscriptions, memberships, purchases, benefits/credits, payment history and receipts.
- [ ] Add subscription lifecycle: trial, start, renew, upgrade, downgrade, interval switch, cancel, resume, expiry and restore.
- [ ] Add payment method management using provider tokens; never store raw card data/CVV.
- [ ] Select payment provider(s) after technical, commercial and platform-policy review; do not assume a provider.
- [ ] Design order ledger, payment transactions, invoices, refunds, disputes, provider event inbox and reconciliation.
- [ ] Build server-side payment verification, signed webhook verification, replay protection and idempotency.
- [ ] Build granular entitlement engine with scope, expiry, revocation and cross-platform consistency.
- [ ] Add digital membership cards with privacy-safe QR verification.
- [ ] Add family/gift membership, verified guardian permissions and junior purchase controls.
- [ ] Add Coach, Club and Organisation billing, seats, invoices and role-scoped admin controls.
- [ ] Add admin catalogue, price, subscription, refund, finance, support and audit views.
- [ ] Add billing notifications, renewal reminders, failed-payment handling and customer support.
- [ ] Review Australian consumer law, privacy, GST/invoicing, refund terms, Apple/Google purchase rules and provider contracts before real payments.
- [ ] Keep proposed AUD prices as hypotheses until approved; use test-mode or clearly labelled mock checkout until all gates pass.

## H. Existing platform modules — retain all approved scope

- [ ] All 20 additional modules in the master scope and feature coverage register.
- [ ] Three restored live-sports services: scores, commentary and match updates.
- [ ] Community, messaging, moderation and reporting.
- [ ] Training, learning, athlete passport, scouting and analytics.
- [ ] Wearables and video analysis with consent, privacy and rights.
- [ ] Events, tournaments, facilities, bookings, officials and ticketing.
- [ ] Injury/recovery, nutrition and mental wellness only with qualified review and safeguards.
- [ ] Adaptive/inclusive sports, accessibility and safeguarding.
- [ ] Scholarships, sponsorship, volunteering and anti-doping/ethics education.
- [ ] Localization, WCAG 2.2 AA, security, observability, backups and incident response.

## I. Release gates

A feature is production-complete only after its UX, API, data source/provider rights, persistence, authorization, error/offline behaviour, automated and browser tests, accessibility, security/privacy review, monitoring, documentation, support and deployment are verified. Record evidence and date before checking an item complete.
