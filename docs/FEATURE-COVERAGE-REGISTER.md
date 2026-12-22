# SPORTS ONE — Complete Feature & Service Coverage Register

**Purpose:** This is the delivery-control register for the full SPORTS ONE product. It exists to prevent approved services from disappearing between the product scope, design, implementation and launch. The authoritative product requirements remain in [MASTER-PRODUCT-SCOPE-v1.1.md](MASTER-PRODUCT-SCOPE-v1.1.md); this register maps every requirement to its delivery state and dependencies.

**Status definitions**
- **Existing / partial:** repository contains a starter page, catalogue, provider adapter or limited implementation. It is not automatically production-complete.
- **Foundation added:** schema, API slice or prototype exists on the feature branch; infrastructure may not be configured.
- **Planned:** approved scope, not yet implemented or verified.
- **External dependency:** requires provider rights, contract, partner, regulatory review, credentials or deployment.

Do not mark a feature complete until user journey, backend/API, persistence, authorization, tests, monitoring, documentation, accessibility and support operations have been verified.

## A. Current repository baseline — preserve and extend

| Existing area | Current evidence / boundary | Delivery state |
|---|---|---|
| Public homepage and responsive landing | Existing static homepage and navigation | Existing; regression-protect |
| Sports directory | 140 searchable sport and discipline entries across 10 categories, search and filters | Existing starter; taxonomy completeness and localization to verify |
| Football hub | League/competition catalogue and date-based events through TheSportsDB | Existing partial; provider coverage varies |
| Cricket hub | Date-based schedule discovery through TheSportsDB | Existing partial; not guaranteed live |
| Basketball hub | Date-based schedule discovery through TheSportsDB | Existing partial |
| Tennis hub | Date-based schedule discovery through TheSportsDB | Existing partial |
| Match centre | Event detail and optional timeline/statistics lookups | Existing partial; event coverage varies |
| News/editorial cards | Starter content and story cards | Existing starter; editorial CMS/licensing/moderation not complete |
| Australia clubs directory | 472 public-source starter listings across selected Australian regions; the read-only audit reports 472 non-empty top-level listing records | Existing starter; not a complete national verified directory. The count is a structural listing count, not proof that every record is current, unique or fully verified |
| Platform service catalogue | Cards for scores, fixtures, match centre, standings, profiles, news, favourites, alerts, media, tournaments and statistics | Existing catalogue; some entries are discovery-only or planned |
| Cloudflare football API gateway | Health, live fixtures, date fixtures and fixture detail routes | Code exists; API key, plan, deployment and coverage require verification |
| SPORTS ONE master scope and roadmap | Product requirements, 3 restored live features and 20 additional modules | Added on feature branch |
| SPORTS ONE ID account API | Access JWT validation, profile/preferences/roles read API and D1 migration | Foundation added; Access/D1 deployment and end-to-end session tests outstanding |
| Personalized dashboard prototype | Field, multi-sport, level, goals and language controls; optional API wiring | Prototype; requires configured API URL and real login |

## B. Core platform services — full coverage register

| ID | Service / capability | Minimum acceptance scope | Current delivery state |
|---|---|---|---|
| CORE-01 | SPORTS ONE ID and account | Registration, login, verification, profile, recovery, sessions, deletion/export | Foundation added; full consumer identity flow planned |
| CORE-02 | Multi-role user accounts | Multiple approved roles, role request/review, permission checks | Role schema/read API foundation; workflows planned |
| CORE-03 | Personalization | Primary field, multiple sports, skill, goals, language, editable recommendations | Dashboard prototype and preference API foundation |
| CORE-04 | Sports directory and knowledge | Categories, rules, formats, skills, equipment, glossary and discovery | Directory starter exists; content completeness planned |
| CORE-05 | AI sports assistant | Safe Q&A, grounded retrieval, citations, escalation and usage controls | Planned |
| CORE-06 | Training plans | Goal-based plans, schedules, progress, adaptations and coach review | Planned |
| CORE-07 | Learning hub | Courses, lessons, assessments, certificates, progress and instructor tools | Planned |
| CORE-08 | Fitness and wellness | Activity, fitness education, progress and safe professional referrals | Planned |
| CORE-09 | News and articles | Editorial CMS, sport/league feeds, moderation, localization and rights | Starter cards exist; full CMS/feed planned |
| CORE-10 | Media and video | Upload, playback, rights, reporting, storage controls and moderation | Planned |
| CORE-11 | Events and tournaments | Event discovery, registration, fixtures, results and organizer workflows | Starter discovery exists; end-to-end workflows planned |
| CORE-12 | Teams and clubs | Club profiles, team rosters, memberships, communications and verification | Clubs directory starter; team workflows planned |
| CORE-13 | Community and messaging | Profiles, follows, posts, comments, chat, blocks, reports and moderation | Planned |
| CORE-14 | Career, jobs and opportunities | Listings, applications, saved opportunities and employer tools | Planned |
| CORE-15 | Scholarships and education | Search, eligibility, deadlines, applications and verified sources | Planned |
| CORE-16 | Nearby services | Location-aware discovery, filters, maps, verified provider profiles | Clubs directory starter; broader services planned |
| CORE-17 | Bookings | Availability, reservation, cancellation, refunds and provider calendar | Planned; payment/provider integrations |
| CORE-18 | Marketplace | Catalogues, seller onboarding, cart, orders, returns, disputes and reviews | Planned |
| CORE-19 | Payments and subscriptions | Payment provider adapters, plans, renewals, receipts, refunds, tax handling | Planned; country-specific providers/legal review |
| CORE-20 | Notifications | In-app, email, push, preferences, delivery status and quiet hours | Planned |
| CORE-21 | Saved items and achievements | Favorites, bookmarks, badges, milestones and privacy controls | Starter favourites catalogue; persistence planned |
| CORE-22 | Parent/guardian dashboard | Verified family links, age-aware controls, activity and permissions | Schema foundation only; verification/workflows planned |
| CORE-23 | Admin portal | CMS, users, roles, reports, verification, provider settings and audit | Planned |
| CORE-24 | Localization and accessibility | Translation workflow, RTL, locale formatting, WCAG 2.2 AA testing | Planned |
| CORE-25 | Search and discovery | Unified search, filters, ranking, indexing and safe suggestions | Existing sport/club search; unified search planned |

## C. Restored live sports services — mandatory scope

| ID | Service | Minimum acceptance scope | Dependency / state |
|---|---|---|---|
| LIVE-01 | Live Sports Scores | Scoreboards by sport/competition, event state, freshness and coverage labels | Licensed provider per sport/competition; existing football gateway is not evidence of all-sport coverage |
| LIVE-02 | Live Match Commentary | Event-by-event commentary, timestamps, language and source attribution | Commentary rights and provider coverage |
| LIVE-03 | Live Match Updates | Score/state/key-event notifications, user preferences, deduplication and delivery receipts | Provider event feed plus notification infrastructure |

**Live data policy:** never label fixtures or sample values as live. Show live, delayed, sample, unavailable and last-updated states explicitly. Provider selection must cover each target sport, competition, territory, permitted display method and redistribution right.

## D. Twenty approved additional sports modules — none may be dropped

| # | Module | Minimum acceptance scope | Delivery state |
|---:|---|---|---|
| 01 | Athlete Digital Passport | Verified identity/profile, achievements, certificates, history, shareable privacy controls | Planned |
| 02 | Talent Scouting & Recruitment | Searchable talent profiles, tryouts, invitations, consent and club workflows | Planned |
| 03 | Advanced Sports Analytics | Metrics, trends, comparisons, explainability and data provenance | Planned |
| 04 | Smart Wearables Integration | Opt-in device connections, sync, revoke, data minimization and source attribution | Planned; device APIs/consent |
| 05 | AI Video Performance Analysis | Secure upload, consent, analysis feedback, deletion and human-review limits | Planned; AI/video infrastructure |
| 06 | Team Management System | Rosters, attendance, schedules, assignments, communication and access roles | Planned |
| 07 | Sports Facility Booking | Facility listings, live availability, booking, cancellation and refund flows | Planned; provider onboarding |
| 08 | Referee & Officials Management | Credentials, availability, assignment, conflict checks and payment status | Planned |
| 09 | Tournament Management Pro | Entries, eligibility, draws, brackets, fixtures, officials, venues and results | Planned |
| 10 | Sports Ticketing & Venue Experience | Ticket inventory, checkout, digital tickets, seating and entry validation | Planned; ticketing partner |
| 11 | Injury Rehabilitation & Recovery | Recovery education, progress tracking, clinician referrals and safety boundaries | Planned; health privacy and clinical review |
| 12 | Sports Nutrition & Diet Planning | Education, plans, allergy/preferences, dietitian referrals and safety boundaries | Planned; qualified content review |
| 13 | Sports Psychology & Mental Wellness | Mental-skills education, professional directory and crisis/escalation policy | Planned; qualified review |
| 14 | Athlete Safety & Safeguarding | Report/response workflows, child safety, moderation, verified adults and audit | Planned; safeguarding operations |
| 15 | Adaptive & Inclusive Sports | Para-sport discovery, adaptive equipment, accessible facilities and filters | Planned |
| 16 | Sports Scholarships & Education Pathways | Verified scholarships, eligibility, deadlines and application tracking | Planned |
| 17 | Sponsorship & Brand Partnerships | Athlete/team media kits, brand discovery, proposals, contracts and disclosures | Planned |
| 18 | Fan Loyalty & Membership | Club memberships, points, rewards, benefits and fraud controls | Planned |
| 19 | Sports Volunteering | Verified opportunities, registration, scheduling and participation records | Planned |
| 20 | Anti-Doping & Sports Ethics Education | Official-source learning, fair-play content, updates and reporting links | Planned; authority-source maintenance |

## E. User roles and journeys — coverage requirement

Detailed authorization design, role lifecycle, permission families and sensitive-resource rules are specified in [ROLE-PERMISSION-MATRIX.md](ROLE-PERMISSION-MATRIX.md).

The platform must support a single account with multiple explicitly granted roles, including:
- Visitor / guest
- Athlete / player
- Parent / guardian
- Sports fan / supporter
- Coach / trainer
- Academy / school
- Club / team manager
- Event / tournament organizer
- Referee / match official
- Sports professional / specialist
- Facility / service provider
- Marketplace seller / business owner
- Advertiser / sponsor / brand partner
- Volunteer
- Moderator / support agent
- Platform administrator / super administrator

Each role requires a defined journey, profile, permission matrix, verification rules where applicable, and role-specific dashboard. A selected sport or primary field must never grant privileges. Organization membership, ownership and explicit permissions are checked server-side.

## F. Platform-wide non-functional and operational services

- Security: verified identity, least privilege, server-side authorization, rate limits, secure secrets, audit logs, vulnerability management and incident response.
- Privacy: consent, purpose limitation, minimization, retention/deletion, export, data residency review and privacy notices.
- Child safeguarding: age-aware experiences, guardian verification, safe messaging, reporting and escalation.
- Accessibility: WCAG 2.2 AA target, keyboard/screen-reader support, captions, contrast and accessible booking/forms.
- Localization: language coverage, translation review, right-to-left layout, local dates/times/currency and locale-specific content.
- Reliability: backups, restore tests, monitoring, alerting, queues, retries, idempotency and disaster recovery.
- Performance: CDN/cache strategy, image/video optimization, load tests, API budgets and mobile-network resilience.
- Trust and moderation: user reports, appeals, spam/fraud controls, verified-provider badges and moderation audit.
- Legal/commercial: content, image, video, league/club mark, live data and ticketing rights; marketplace, consumer, tax and payment review per launch market.
- Operations: support tooling, knowledge base, admin roles, incident playbooks, service status and provider support contacts.
- Analytics: privacy-respecting product analytics, feature adoption, funnel metrics and data quality.
- Advertising: consent/targeting controls, ad labeling, brand safety, reporting and billing if monetization is enabled.

## F2. Required platform foundations — add before scaling modules

These foundations are product capabilities in their own right. A static card or placeholder does not satisfy acceptance.

| ID | Foundation | Minimum acceptance criteria | Priority / delivery state |
|---|---|---|---|
| FOUND-01 | Unified Sports Data System | Canonical IDs for sports, disciplines, aliases, governing bodies, clubs, teams, athletes, venues, competitions and events; source-specific ID mapping; deduplication; merge/split audit; stable public identifiers. | P0; migrations 0005–0007, SQLite migration/immutability contracts, guarded quality/source/provisional-ID/independent-rights/verification/duplicate-review APIs merged (PRs #8–#9); restricted steward UI and source-rights/verification/duplicate-review workflows merged (PRs #10–#11); real D1 staging validation, Access group setup, role-separated browser tests and operational recovery rehearsal pending |
| FOUND-02 | Sports Data Quality & Coverage Dashboard | Per-record source/provenance, checked-at date, confidence, verification state and freshness; coverage by sport/state/territory/entity type; missing-field and stale-feed queues; exportable audit trail. | P0; build alongside FOUND-01 |
| FOUND-03 | Unified Search Foundation | Search sports, clubs, teams, venues, governing bodies, events, competitions, coaches and athletes; aliases, filters, Australian geography, safe empty/error states and ranking transparency. | P1; Australia-only index initially |
| FOUND-04 | Australian Location & Map Discovery | State/territory, council, suburb and distance filters; verified club/facility locations; accessible list alternative; approximate/private location controls; no exposure of junior/private addresses. | P1; after location provenance rules |
| FOUND-05 | Customer Support & Complaints Centre | Help articles, contact/case intake, case IDs, status, ownership, response targets, attachments policy, escalation, complaint/appeal routes and audit. | P1; before paid transactions or public community scale |
| FOUND-06 | Trust, Safety & Moderation Centre | Report/block/mute, moderation queues, evidence handling, appeals, verified organisation/adult workflows, safeguarding escalation, abuse/fraud controls and moderator audit. | P0; minimum safety workflows before community or junior interactions |
| FOUND-07 | Data Privacy & Consent Centre | Clear purposes, granular consent, guardian/child consent where applicable, access/export/deletion requests, retention controls, connected-device permissions and consent history. | P0; before sensitive or account-linked data collection |
| FOUND-08 | Finance Reconciliation & Ledger | Separate order, payment, refund, fee, tax, payout and entitlement ledgers; provider-event idempotency; reconciliation exceptions; close/report workflow and audit. | P1; mandatory before real payment launch |
| FOUND-09 | Service Health & Operations Monitoring | API/provider health, stale-data alerts, job/queue failures, error rates, backup/restore evidence, incident ownership, status communication and runbooks. | P0; before production launch |
| FOUND-10 | Accessibility & Localization System | WCAG 2.2 AA target, keyboard and screen-reader testing, captions, contrast, accessible forms, translation review, locale-aware dates/times/currency and language fallback. | P0; continuous from first release |

### Foundation sequencing and dependency rules
1. FOUND-01 establishes canonical identity and alias mapping; FOUND-02 measures source quality and coverage against those identities.
2. FOUND-03 and FOUND-04 consume canonical records and verified geography; they must not invent or infer missing locations.
3. FOUND-06 and FOUND-07 are prerequisites for community, junior experiences, public profiles, wearable connections and sensitive personal data.
4. FOUND-05 is required before broad public participation and before any paid support obligation is offered.
5. FOUND-08 is a hard gate for real payments, refunds and payouts; mock checkout must remain explicitly labelled.
6. FOUND-09 and FOUND-10 are cross-cutting release requirements, not optional later modules.

## G. Release gate and no-omission rule

For every row in sections B–F, maintain a linked issue/epic, owner, priority, acceptance criteria, dependency, target release and evidence. A row cannot be marked shipped based on a navigation card, static mock, placeholder, schema-only migration or unconfigured API. Every feature must pass:
1. User journey and responsive/accessibility review.
2. Backend/API and persistent data verification.
3. Authentication, authorization and tenant/ownership checks.
4. Automated tests, integration tests and security review.
5. Monitoring, operational runbook and failure-state handling.
6. Privacy, safety, licensing and legal review where applicable.
7. Documentation and support readiness.

**Phasing rule:** later-phase classification changes sequencing only; it does not remove approved requirements. Safety, privacy, security, accessibility, data quality and operational monitoring remain foundation work.

**No feature is intentionally removed by this register.** Any proposed scope change must be recorded explicitly with the reason, impact and approval; otherwise all listed capabilities remain in the product backlog.


## E. Newly approved — Membership, Subscription Store and Payment Management

Full requirements: [MEMBERSHIP-SUBSCRIPTION-PAYMENT-SPEC.md](MEMBERSHIP-SUBSCRIPTION-PAYMENT-SPEC.md). These are approved product requirements; implementation state remains planned until verified.

| ID | Capability | Minimum acceptance scope | Delivery state |
|---|---|---|---|
| COM-01 | Product and plan catalogue | Versioned Free, PLUS, PRO, COACH, CLUB, ORGANISATION and FAMILY products, feature matrix and eligibility | Approved; planned |
| COM-02 | Store and product detail | Categories, search/filter, product details, price, terms, trial and renewal disclosure | Approved; planned |
| COM-03 | Pricing and promotions | Monthly/annual/custom/one-time, AUD first, GST display, coupons, trials, gifts and price-change rules | Approved; planned; prices unapproved hypotheses |
| COM-04 | Purchase Dashboard | Overview, subscriptions, memberships, orders, benefits, payment history and receipts | Approved; planned |
| COM-05 | Subscription lifecycle | Start, trial, renew, upgrade, downgrade, cancel, resume, expiry and restore | Approved; planned; provider dependent |
| COM-06 | Payment management | Provider checkout, tokenized methods, transaction states, receipts and invoices | Approved; planned; provider selection required |
| COM-07 | Refunds and disputes | Eligibility, approval, provider execution, status, chargebacks and entitlement adjustment | Approved; planned |
| COM-08 | Entitlement engine | Server-authoritative, granular, scoped, expiring and revocable access grants | Approved; planned |
| COM-09 | One-time purchases | Digital content, training, coaching, event/tournament passes, reports and certificates | Approved; planned |
| COM-10 | Digital membership card | Secure identifier/QR, validity, status and privacy-safe verification | Approved; planned |
| COM-11 | Family and gift membership | Guardian link, junior controls, gift redemption, family seats and privacy | Approved; planned; safeguarding gate |
| COM-12 | Coach/Club/Organisation billing | Seats, organisation invoices, member fees, scoped billing roles and reconciliation | Approved; planned |
| COM-13 | Admin and finance portal | Catalogue, prices, subscriptions, refunds, audit, support and reconciliation | Approved; planned |
| COM-14 | Billing notifications and support | Renewal, failure, expiry, refunds, cases and user preferences | Approved; planned |
| COM-15 | Security and compliance | Signed webhooks, idempotency, server verification, tax/privacy/consumer/platform review | Mandatory launch gate |
| COM-16 | Analytics | Conversion, recurring revenue, churn, refunds, provider fees, taxes and net revenue | Approved; planned |

**Payment launch gate:** do not enable real payments until provider selection/contracts, credentials, API contracts, verified signed webhooks, server-side verification, approved prices/terms, refund policy, tax/legal review and applicable Apple/Google purchase-policy review are complete. Test/mock checkout must be clearly labelled. A successful client callback alone never grants an entitlement.


## F. Sports data stewardship dashboard — prototype added

| ID | Capability | Evidence | Delivery state |
|---|---|---|---|
| FOUND-01-UI | Restricted sports-data steward console | `sports-data-steward.html` reads aggregate quality metrics plus source-rights, verification and duplicate-review queues through role-protected Worker APIs; supports independent rights decisions, source verification and non-destructive duplicate decisions | Static UI and source-rights queue API prototype added; Worker/D1/Cloudflare Access configuration, staging browser tests and operational deployment remain outstanding |

**Security boundary:** the page is not an authorization layer. Each API request is checked by Worker-side Access JWT and separate group membership. It is not production-ready until deployed behind the intended Cloudflare Access application and tested with real role-separated accounts. It deliberately does not perform entity merges or expose personal data.
