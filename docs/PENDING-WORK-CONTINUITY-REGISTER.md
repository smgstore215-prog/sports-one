# SPORTS ONE — Master Pending Work & Continuity Register

**Purpose:** Preserve unfinished work across development sessions. This is a living checklist; do not delete an item because a new feature is approved. Update status only with repository evidence, tests or an explicit decision.

**Operating rules**
- PR #4 was merged into `main` as `8cbb3608eb77a01bde9c49f6da20e2b88807718c`.
- PR #7 (Unified Sports Data Foundation) merged as `03b7feaf4257417a2f3a9d182ff0ab1f8cff2528`; PR #8 (verification and duplicate-review APIs) merged as `3d11f79d528215efece277360b58f9e28650b6d6`; PR #9 (D1 migration safety and recovery) merged as `9457ef24e00635015861f743b31d4d5d44731d77`; PR #10 (restricted steward dashboard) merged as `9fc095d12d6173ae0b376d3e56fe074e4b2637a2`; PR #11 (independent source-rights review queue and dashboard workflow) merged as `2df242ad34d920f50b5421e8f59c6d7ed00d3346`; PR #12 (Australia state/territory governance source register) merged as `8885c2c7ba2bfd55a8ff200056a60f0e3453d0dc`; PR #13 (governance source classification and continuity reconciliation) merged as `13ab192d8d5afce748c821d574eb11e982732b31`; PR #14 (ACT sport governance candidate register) merged as `d817e17c55a1bc163a82ec83b1ec14481193c6b8`. Required checks passed on the PR heads. Post-merge Worker workflows reported success but skipped the actual deploy step because required secrets were unavailable. No Cloudflare Worker production deployment, Pages deployment, remote D1 migration or production data import occurred.
- Continue new work on a dedicated feature branch and open a fresh PR after validation. Do not deploy to production without separate approval.
- Keep Discover Sports Australia-only until Australian coverage review and acceptance. No international discovery rollout before that gate.
- Do not claim a prototype, document, schema or unconfigured Worker is production-ready.
- Do not connect undocumented or unlicensed sports/payment endpoints.
- Update this register and `docs/FEATURE-COVERAGE-REGISTER.md` when work changes state.
- Preserve every prior roadmap module and the Smart Hybrid Auto-Update work.

## A. Immediate continuity and PR controls

- [x] Apply the approved phased-delivery classification: preserve later-phase modules in the backlog; do not expose unbuilt items as active capabilities. Evidence: `docs/PHASED-MODULES-AND-PLATFORM-FOUNDATIONS.md`.
- [ ] Deliver platform foundations in priority order: canonical sports data, provenance/quality, unified search, Australian location discovery, support, trust/safety, privacy controls, finance reconciliation, service health and accessibility/localization.
- [x] Keep homepage Discover Sports Australia-only; removed active global/country switching from `index.html`. Continue to guard every Discover Sports entry point until Australian coverage is accepted.
- [x] Label illustrative homepage stories and scores as sample previews; homepage story cards now state sample preview and the scoreboard is already labelled illustrative, not live.

- [x] PR #4 latest-head Site Quality, backend/onboarding validation, CodeQL and secret-scan checks passed before merge; main now contains merge commit `8cbb3608eb77a01bde9c49f6da20e2b88807718c`.
- [x] Investigate the latest Site Quality CI failure: the clubs listings array contained one accidental empty slot (a doubled comma) before Dodges Ferry Horse Riding Club, so the array length was 473 while the audit skipped the sparse slot and emitted 472 records. Removed the extra comma and changed the audit iteration to visit every index so future sparse entries are detected as structural problems. Fix commits: `d33524b9a65bc13e4fef2a447969a15400987297` and `e795062b4877c2f50b64d35d1ed1575f07e675fe`. CI rerun is still required.
- [ ] Run the complete repository validation suite on each new feature branch and record actual results before opening a PR.
- [ ] Reconcile documentation counts and status claims against current source (sports categories, club records, feature modules); do not carry stale numbers forward.
- [x] Guard the GitHub Pages workflow: pushes to the feature branch no longer deploy the public site; deployment now requires a manual workflow dispatch with `confirm_production_deploy=true`. This preserves the demo workflow while separating PR merge permission from public deployment approval.

## B. Australia-first Discover Sports — highest ongoing priority

- [x] Add the initial canonical sports data model design and source-provenance contract (`docs/UNIFIED-SPORTS-DATA-MODEL.md`).
- [x] Add D1 migration `0005_unified_sports_data.sql` for canonical entities, namespaced external IDs, source records/rights state, aliases, field evidence, relationships and non-destructive merge-review records. No production data imported; deployment remains pending.
- [x] Add SQLite migration contract test `scripts/test_unified_sports_data.py` and include it in Site Quality CI. Real D1 staging verification remains pending.
- [x] Add a guarded Worker API slice for aggregate quality metrics, source registration and AU-only provisional entity provisioning (`GET /api/admin/sports-data/quality`, `POST /api/admin/sports-data/sources`, `POST /api/admin/sports-data/entities`). Source rights are forced to review-pending; entity creation requires a separately configured import group and an approved source. No existing club rows are imported.
- [x] Add migration 0006 and an independent source-rights review API. A third Cloudflare Access group is required; the source registrant cannot approve their own source; approved/restricted/prohibited decisions are retained in an append-only review table and security audit log. Staging configuration and real D1 verification remain pending.
- [x] Merge source-record verification queue and decisions with rights-approved gate, checked timestamp, confidence and field-level evidence (PR #8; not deployed).
- [x] Merge duplicate-candidate submission, separate reviewer queue and independent decision audit; decisions never perform destructive merges (PR #8; not deployed).
- [ ] Add rollback/reversal API and explicit field-evidence correction workflow; do not auto-merge canonical records.
- [x] Add D1 staging migration/recovery runbook, offline migration safety test and immutable source-rights audit migration 0007; PR #9 merged as `9457ef24e00635015861f743b31d4d5d44731d77`. Offline SQLite contracts pass; this is not a real remote D1 rehearsal.
- [ ] Deploy to isolated Cloudflare staging D1 and validate real migrations, transactions, Access group membership and audit records before production use.
- [x] Add restricted frontend steward dashboard with source registration/quality, verification queue and non-destructive duplicate-review workflows (PR #10).
- [x] Add independent source-rights review queue and rights decision form to the steward dashboard (PR #11). Operational use remains blocked on isolated D1 staging, Cloudflare Access group configuration and role-separated browser tests.
- [x] Add machine-readable JSON output to the read-only clubs quality audit and a contract test; CI execution is pending confirmation.
- [ ] Extend the quality report with explicit field-level source evidence, freshness dates and reviewed verification states as source data is enriched.
- [x] Design and implement canonical alias/source-ID mapping schema without assigning IDs before identity review.
- [x] Implement initial controlled provisional ID issuance and source-record creation behind authenticated, AU-only import gates; production/staging configuration remains pending.
- [ ] Implement alias lookup, field-evidence review and source record ingestion/update workflows behind authenticated review APIs.

- [ ] Complete canonical taxonomy and alias/variant review across team, individual, Olympic, Paralympic, indoor, outdoor, aquatic, combat, motor, winter, traditional and adaptive/inclusive sports.
- [ ] For every sport, record national body, state/territory body, recognition/relationship type and official source.
- [x] Add official source entry-point register for all eight Australian jurisdictions (PR #12; `docs/AUSTRALIA-STATE-TERRITORY-GOVERNANCE-SOURCE-REGISTER.md`). This is a source map, not a complete transcribed/verified national governance dataset.
- [x] Add ACT participation-directory candidate register with explicit non-recognition caveat (PR #14; `docs/ACT-SPORT-GOVERNANCE-CANDIDATE-REGISTER.md`). This is not a formal recognition list and no organisations were imported.\n- [ ] Add NT, SA and Tasmania registers and refresh WA/VIC/NSW/QLD lists with current official source and identity checks. NT/SA candidate transcription is now in review in PR #15; Tasmania remains pending.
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

- [ ] Verify Victoria and NSW source transcriptions and resolve ambiguous/misspelled names. NSW official recognised SSO/SSOD source is now linked directly in the source register; the NSW register remains an initial transcription with flagged identity/role questions.
- [ ] Extend Queensland register from initial source extraction to a fully reviewed identity/relationship register.
- [x] Add ACT candidate register (PR #14; source snapshot dated 22 December 2026).\n- [ ] Add NT/SA/Tasmania registers with source and effective-date metadata; NT/SA candidates are in PR #15.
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
- [ ] Apply migrations and run real D1 batch rollback/isolation tests using the staging-only procedure in `docs/D1-STAGING-MIGRATION-RECOVERY-RUNBOOK.md`.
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

## I. Approved phased delivery — retain, but do not front-load

The following capabilities remain approved product scope. They are scheduled after the first dependable Australia-first discovery and platform-foundation releases; they are not cancelled or silently removed.

### Phase 2 — after identity, data and safety foundations
- [ ] Athlete Digital Passport enhancements and Talent Scouting & Recruitment, after verified identity, consent, role permissions and source-backed records.
- [ ] Advanced Sports Analytics, after canonical event/athlete IDs, data provenance, quality checks and adequate licensed data coverage.
- [ ] Team Management, Referee & Officials Management and Tournament Management Pro, after organization tenancy, invitations, role workflows and audit trails.
- [ ] Sports Facility Booking and Sports Ticketing & Venue Experience, after verified provider onboarding, availability contracts, payment/refund controls and operational support.
- [ ] Sports Scholarships & Education Pathways and Sports Volunteering, after verified source registers, expiry/review dates and application/support workflows.
- [ ] Fan Loyalty & Membership enhancements, after shared identity, entitlement, anti-fraud and commerce foundations.

### Phase 3 — provider-, specialist- or high-risk-dependent
- [ ] Smart Wearables Integration, only after device-provider agreements, explicit opt-in, granular permissions, revocation and data minimisation.
- [ ] AI Video Performance Analysis, only after video rights/consent, secure storage, deletion, processing-cost controls and human-review boundaries.
- [ ] Injury Rehabilitation & Recovery, Sports Nutrition & Diet Planning and Sports Psychology & Mental Wellness, only with qualified professional review, safe boundaries, referral/escalation and sensitive-data protections.
- [ ] Sponsorship & Brand Partnerships and broader Marketplace expansion, only after seller/brand verification, contracts, disclosures, payout reconciliation, dispute handling and consumer-law review.
- [ ] International discovery and country-specific commerce, only after explicit Australia acceptance plus market-specific data rights, localization, tax, privacy and support readiness.

### Never defer from the foundation release
- [ ] Identity and server-side authorization, security, privacy/consent, child safeguarding, reporting/appeals, accessibility, source provenance, data-quality states, backup/restore and operational monitoring.
- [ ] Australia-first sport taxonomy, governing-body mapping, club/venue discovery and honest live-data coverage labels.

## J. Release gates

A feature is production-complete only after its UX, API, data source/provider rights, persistence, authorization, error/offline behaviour, automated and browser tests, accessibility, security/privacy review, monitoring, documentation, support and deployment are verified. Record evidence and date before checking an item complete.


## K. Sports data stewardship console — current state

- [x] Add a restricted static UI prototype at `sports-data-steward.html` for aggregate quality metrics, verification queue review and non-destructive duplicate-review decisions.
- [x] Use the existing Worker APIs and rely on server-side Access JWT/group checks; do not treat the page as an authorization boundary.
- [ ] Configure the Worker URL, D1 binding/migrations, Access application, issuer/audience, allowed origins and distinct steward/import/rights-review/verification/merge-review groups in an isolated staging environment.
- [x] Add a bounded source-rights review queue read endpoint, restricted to the independent rights-review group, and a dashboard review form.
- [ ] Add automated browser integration tests using separate real Access role accounts, including 401/403 and cross-role denial cases.
- [ ] Validate same-site Access cookie, CORS and allowed-origin behaviour in staging before operational use.
- [ ] Keep the dashboard inaccessible to the public; no production deployment is authorized by this work.


## Latest governance and CI checkpoint — 22 December 2026

- PR #11 merged: `2df242ad34d920f50b5421e8f59c6d7ed00d3346`; PR #12 merged: `8885c2c7ba2bfd55a8ff200056a60f0e3453d0dc`; PR #13 merged: `13ab192d8d5afce748c821d574eb11e982732b31`; PR #14 merged: `d817e17c55a1bc163a82ec83b1ec14481193c6b8`; PR #15 (NT/SA candidate registers) merged: `209d33e377ceadb23b1b0ad9a88ce94840793b4f`.
- PR #15 head checks: Site Quality, CodeQL and Secret Scanning all completed successfully before merge.
- PR #16 (Tasmania 2027–28 Active Industry Fund candidate register) merged: `aa3678e7b31f1701be184370b2effc34724e8829`. Site Quality, CodeQL and Secret Scanning all passed on the final PR head. The register transcribes all 36 official successful applicants and published award amounts; funding is not treated as formal recognition or proof of national affiliation.
- PR #17 work is in progress on `research/tasmania-national-affiliation-crosswalk-v1`: adds a preliminary sport-level reference crosswalk against the ASC Australian Sports Directory. The table is explicitly not an affiliation determination; direct organisation/national-body evidence is still required.
- Next governance task: verify the legal/display names, national affiliations and service coverage of all 36 Tasmania funding recipients; then refresh NSW/Victoria/Queensland/WA against current official sources. Preserve source category (recognised SSO/SSOD, broad participation directory, funding cohort, peak body or service provider) and do not treat these as equivalent.
- Next platform task: configure a non-production Cloudflare D1 staging environment only after secrets, Access groups, backup destination and rollback/restore test plan are reviewed. No remote D1 work has occurred.
- No production deployment was requested. Worker deployment remains blocked by unavailable repository deployment secrets/configuration; do not describe it as deployed.

## Session continuation update — 22 December 2026

- [x] PR #16 merged: Tasmania Sport Governance Candidate Register. Merge commit: aa3678e7b31f1701be184370b2effc34724e8829.
- [x] PR #17 merged: preliminary Tasmania national sport affiliation crosswalk. Merge commit: da0f71ab43865e8c58df6952b603e1c3bde7e8be. Its three required checks (Site Quality, Secret Scanning, CodeQL) passed on head ab3d1e7618f4fba86aa2c6def20831a7ae26307d.
- [ ] Victoria national sport crosswalk is being prepared on branch research/victoria-national-affiliation-crosswalk-v1; candidate matches are not affiliation evidence. Require Site Quality, Secret Scanning and CodeQL before merge.
- [ ] Continue identity-level evidence review for Victoria, then regional association and local-club source mapping. Do not convert candidate sport matches into canonical organisation relationships.
- Production Pages, Worker and D1 remain undeployed; no live-feed or payment provider has been activated.


## Session continuation update — 22 December 2026

- [x] PR #18 merged: preliminary Victoria national sport affiliation crosswalk. Merge commit: 24aab10133e74840afbc140d4e6132c94e729abf. Site Quality, Secret Scanning and CodeQL all passed on head 38f6a82bbb7dd8b29f66b1c30f0505e18dbc8921.
- [ ] South Australia national sport reference crosswalk prepared on branch research/south-australia-national-affiliation-crosswalk-v1; candidate matches remain unverified and are not affiliation evidence.
- [ ] After SA review, continue Western Australia governance/source mapping and identity-level affiliation verification.
- Production Pages, Worker and D1 remain undeployed; no live-feed or payment provider has been activated.


## Session continuation update — 22 December 2026

- [x] PR #19 merged: preliminary South Australia national sport reference crosswalk. Merge commit: f08bc8f6a9dde20aeb2996a591a9f78ec4cb5b52. Site Quality, Secret Scanning and CodeQL passed on head 7c3db1f9df1362e07ec8390830b0e61c57072a57.
- [ ] Western Australia candidate register prepared on branch research/western-australia-governance-register-v1. It uses the WA Government state association directory and DLGSC association listing, with ASC national references marked as candidate-only.
- [ ] Verify WA organisation identities, national relationships, regional associations and local-club source coverage after the documentation checks pass.
- Production Pages, Worker and D1 remain undeployed; no live-feed or payment provider has been activated.


## Session continuation update — 22 December 2026

- [x] PR #19 merged: preliminary South Australia national sport reference crosswalk. Merge commit: f08bc8f6a9dde20aeb2996a591a9f78ec4cb5b52. Site Quality, Secret Scanning and CodeQL passed on head 7c3db1f9df1362e07ec8390830b0e61c57072a57.
- [x] PR #20 merged: Western Australia sport governance candidate register. Merge commit: 425cbcf3edb9b72edc7a9f693cd7ba8b2089434e. Site Quality, Secret Scanning and CodeQL passed on final head 456911001286bf02aa6c839f09701a80d8006f6a.
- [ ] Queensland national sport affiliation candidate crosswalk prepared on branch research/queensland-national-affiliation-crosswalk-v2. All matches remain provisional; funded state-level organisation, Play On! provider status, QSport membership and ASC recognition are separate source relationships.
- [ ] Continue NSW identity-level affiliation verification and state/regional association mapping after Queensland review.
- Production Pages, Worker and D1 remain undeployed; no live-feed or payment provider has been activated.


## Session continuation update — 22 December 2026

- [x] PR #20 merged: Western Australia sport governance candidate register. Merge commit: 425cbcf3edb9b72edc7a9f693cd7ba8b2089434e.
- [x] PR #22 merged: Queensland national sport affiliation candidate crosswalk. Merge commit: ac68fa71293d91641691bcb9d89968629b824e54. CodeQL, Analyze JavaScript, Secret Scanning and Site Quality passed on head deaca90786ab9a140d0718c6e0cc359a241c5368.
- [ ] NSW national sport affiliation candidate crosswalk prepared on branch research/nsw-national-affiliation-crosswalk-v2. All pairings remain provisional pending direct identity and affiliation evidence.
- [ ] Continue identity-level verification of NSW entities with ambiguous legal names, aliases, overlapping discipline bodies and cross-jurisdiction remits; then improve regional and local club source coverage.
- Production Pages, Worker and D1 remain undeployed; no live-feed or payment provider has been activated.


## Session continuation update — 22 December 2026

- [x] PR #24 merged: NSW national sport affiliation candidate crosswalk. Merge commit: 4d9f808cb48b469d6b8fbb6b6797c3283b13219e. CodeQL, Analyze JavaScript, Site Quality and Secret Scanning passed.
- [x] Follow-up ASC directory name-validation pass completed for the NSW crosswalk. 49 national-reference rows now use the ASC directory's published national organisation names where an exact sport match was available; NSO/NSOD distinctions and unresolved identities are retained. This validates national names and sport scope only, not state-to-national affiliation.
- [ ] Review and merge the ASC name-validation follow-up only after all required checks pass.
- [ ] Continue direct identity/affiliation evidence collection for unresolved NSW bodies and local/regional club-source coverage.
- Discover Sports remains Australia-only. No production Pages/Worker deployment, remote D1 migration, real payments or live-feed activation occurred.


## Session continuation update — 22 December 2026

- [x] PR #24 merged: NSW national sport affiliation candidate crosswalk; merge commit 4d9f808cb48b469d6b8fbb6b6797c3283b13219e.
- [x] PR #25 merged: ASC directory name-validation pass for NSW national references; merge commit e90976001bd78b950997abe1144ad7b39b23bc87. CodeQL, Site Quality, JavaScript Analysis and Secret Scanning passed.
- [x] NSW local-club source research expanded with official directories from Blacktown, Inner West, Canterbury-Bankstown, Parramatta, Sutherland Shire and Richmond Valley, plus the NSW council index. This is discovery-source documentation only; no club records imported and no public count changed.
- [ ] Review and merge the refreshed NSW local-club source-register PR after required checks pass.
- [ ] Continue identity-level evidence verification and regional NSW club candidate extraction only after source-by-source deduplication.
- Discover Sports remains Australia-only. No production deployment, remote D1 migration, real payments or live-feed activation occurred.


## UI rendering correction — 22 December 2026

- [x] PR #27 merged: NSW local-club source register expansion; merge commit 073a312eba6df17b683952c0d214a23ff6efe57b. Required CodeQL, JavaScript analysis, Site Quality and Secret Scanning checks passed.
- [x] Identified the visible literal \\n artifacts in sports.html between the Victoria club-directory card, Australia-first build-plan note and platform-services section. The source contained escaped newline text in HTML markup rather than actual line breaks.
- [x] PR #28 merged: corrected sports.html by replacing the two visible literal `\\n` separators with actual source line breaks; merge commit ddf4cf22020bcea3111c4a9155e76374b5dbe5f1. CodeQL, JavaScript Analysis, Site Quality and Secret Scanning passed.
- No club records imported, no public directory count changed, and Australia-only discovery preserved. No production deployment performed.


### HTML escaped-newline regression audit — 22 December 2026

- [x] Reviewed all 18 tracked HTML files for literal \\n sequences after PR #28.
- [x] No remaining visible markup artifacts found. The two remaining occurrences are legitimate JavaScript string escapes: clubs.html enquiry-body line joining and prototypes/account-onboarding/index.html selection parsing; they are runtime string delimiters, not visible HTML text.
- [x] Production HTML content correction is merged to main. GitHub Pages deployment remains a separate production action and was not triggered.


### NSW club candidate research continuation — 22 December 2026

- [x] PR #28 merged: visible escaped newline fix in sports.html; merge commit ddf4cf22020bcea3111c4a9155e76374b5dbe5f1.
- [x] PR #29 merged: continuity register and 18-file HTML escaped-newline audit; merge commit 5410a5d1185f5f474c74d3599107c7c9233c67ca. CodeQL, Secret Scanning, JavaScript Analysis and Site Quality passed.
- [x] Reviewed official Inner West Council and Blacktown City sport directories and documented candidate leads, source classifications and verification controls in the NSW source register.
- [ ] Candidate-level deduplication and official identity/contact verification against existing listings before any import.
- No club records imported or modified, no public count changed, and Australia-only discovery preserved. No production deployment or remote D1 activation.


### NSW Parramatta and Sutherland candidate research — 22 December 2026

- [x] PR #30 merged: Inner West and Blacktown candidate leads and verification controls; merge commit 05eb91345fc3037aaf4b3b059072b373cf4aa0f4. CodeQL, Site Quality, JavaScript Analysis and Secret Scanning passed.
- [x] Reviewed official City of Parramatta and Sutherland Shire Council sport-club pages and documented source-listed candidate leads and entity-classification cautions.
- [ ] Deduplicate all NSW council candidate leads against existing 473 starter listings and one another; verify each organisation's own current identity, locality and official contact route before import.
- No club records imported or modified, no public count changed, and Australia-only discovery preserved. No production deployment or remote D1 activation.





### NSW Canada Bay candidate research — 22 December 2026

- [x] Reviewed City of Canada Bay's official Find a sports club directory and documented sport-grouped candidate leads, source locality context and entity-type cautions.
- [ ] Deduplicate candidate leads across NSW councils and against the existing 473 starter listings; verify identity, locality, current status and official contact routes before import.
- PR #31 Parramatta/Sutherland source-register work merged; PR #33 Canada Bay initial candidate register merged after CodeQL, Secret Scanning, Site Quality and JavaScript Analysis passed.
- No club records imported or modified, no public count changed, and Australia-only discovery preserved. No production deployment or remote D1 activation.


- [x] PR #33 merged: initial Canada Bay candidate leads; merge commit e353abe097832c53e359a43041ade5c9201db89b. All required checks passed.
- [x] Reviewed additional sport and club listings on the City of Canada Bay official directory and 2026 community directory; expanded candidate and entity-classification notes in the NSW source register.
- [ ] Deduplicate and verify all Canada Bay leads against existing listings and NSW council leads; confirm current identity, LGA footprint, parent/section relationships and source rights before any import.
- No club records imported or modified, no public count changed, and Australia-only discovery preserved. No production deployment or remote D1 activation.


### NSW Canada Bay follow-up and repository status — 22 December 2026

- [x] PR #34 merged: expanded Canada Bay candidate leads and entity-classification cautions; merge commit a2e0b9c55b58f9557c958e696f193b7682eda670. CodeQL, Secret Scanning, JavaScript Analysis and Site Quality all passed on head d5fa685e0b29379701d577b2885d3d426533145c.
- [x] Confirmed PR #22 Queensland national sport affiliation crosswalk is merged; its historical mergeability=false state is not an open conflict.
- [ ] Continue candidate-level NSW deduplication against the live starter directory and across council registers; exact-name comparisons alone are insufficient. Resolve aliases, shared domains, parent/section relationships, legal identity, venue and LGA footprint before any import.
- [ ] Review Canada Bay bowling and golf leads separately; verify whether each council-listed name is a club, trading name, facility or operator and whether an entity already exists in the starter directory.
- No club records imported or modified, no public count changed, no canonical IDs or affiliation edges created. Australia-only discovery preserved. No production deployment or remote D1 activation.

## Session continuation update — 23 December 2026

- [x] PR #41 merged: added `node scripts/test_smart_updates.mjs` to Site Quality CI so the Smart Hybrid Auto-Update client contract is exercised in pull requests. Merge commit: f32a8cc6c420502a3d939b6918c1c60583ddbe68. Site Quality, Secret Scanning and CodeQL passed on the exact PR head before merge. This is test coverage only; no Worker endpoint, live provider feed or D1 service was activated.
- [x] PR #42 merged: reconciled the Australia club starter-directory baseline to 472 non-empty top-level listing records and clarified that a structural count is not proof of uniqueness, current status or complete verification. Merge commit: 65a3237196cebaf6ba14899738915e690aceb75a. All required checks passed before merge.
- [x] PR #43 merged: corrected the README sports-directory description to 140 searchable entries across 10 categories and replaced the stale global/24-country discovery-selector description with the current Australia-only Discover Sports guard. Merge commit: 9f8700f39367b13c78a2ad3989c24231821c96f0. Site Quality, Secret Scanning and CodeQL passed on the exact PR head before merge.
- [ ] Continue the Australian coverage review: canonical sport aliases and variants; national NSO/NSOD relationships; state/territory association evidence; local club and council source coverage; competition-source and rights status. Keep taxonomy availability separate from verified clubs, active competitions and live-feed coverage.
- [ ] Extend Smart Hybrid Auto-Update only through separately tested, documented slices. Provider endpoints, licensing, server-side polling, visibility-aware client subscriptions and error/backoff behaviour must be validated before any live feed is connected.
- Current baseline evidence: `clubs.html` has 472 non-empty top-level listing records under the read-only structural audit; `sports.html` exposes 140 searchable entries across 10 categories and Australia-only regional suggestions. These are structural/product counts, not completeness or uniqueness claims.
- Discover Sports remains Australia-only. No production Pages/Worker deployment, remote D1 migration, data import, real payment activation or live-feed activation occurred in this session.


## Session continuation update — 23 December 2026 (latest verified checkpoint)

- [x] PR #54 merged: historical NT 2024–25 Peak Sporting Body funding evidence, including the 37 named recipients and separately classified active recreation/service-provider cohorts. Merge commit: `39a2179419d44abf8ade4fbcac37f81c65895300`. Site quality, Secret scanning and CodeQL all passed on exact head `fa393e540d6c1f72accf5fc476919ee85c853108`. This is a historical expenditure cohort and is not asserted to match the unnamed 37-body aggregate reported in November 2026.
- [x] PR #58 merged: Queensland governance source refresh. Merge commit: `3a822454c563878c39d9b47346b07fa4c12bd85c`. Site quality, Secret scanning and CodeQL passed on exact head `b9b0429831c0137ad0e46c90d58efa226a79a353`. Queensland's 70+ state-level organisations/industry peak bodies and aggregate participant/club figures are sector context, not a verified named roster; AIBF funding, Sporting Partnerships Fund support, Play On! listing and QSport membership remain distinct evidence categories.
- [x] PR #59 merged: Tasmania 2027–28 Active Industry Fund source refresh. Merge commit: `178d78c49a064c533a4b4bdd075c3ee02ae0aba4`. Site quality, Secret scanning and CodeQL passed on exact head `b566cf9fd2f417bb948c8e3389cc19f7fb0f071f`. The 36-recipient funding cohort remains distinct from formal recognition, the 2025–26 Active Industry Fund cohort and the 2025–27 Active Industry Project Fund cohort.
- [x] Confirmed PR #54, #58 and #59 are closed and merged. At the time of this checkpoint, the recent-PR query showed no other open work requiring an immediate merge decision.
- [ ] Continue identity-level verification of NT, Queensland and Tasmania funding/sector entries against each organisation's own authoritative identity and governance sources. Keep combined applicant labels, national/unitary structures, sector service providers, disability sport bodies and active recreation providers distinct.
- [ ] Refresh remaining state recognition sources only where a current official source or effective-date change can be evidenced; do not create repetitive source-refresh PRs without substantive new information.
- [ ] Resume the Australia-wide coverage review: taxonomy aliases, national/state relationships, regional associations, local clubs, competition sources and data rights. No canonical affiliations or club imports are authorised by documentation-only research.
- Main checkpoint after the three merges: `39a2179419d44abf8ade4fbcac37f81c65895300`. Discover Sports remains Australia-only. No production Pages/Worker deployment, remote D1 migration, club/sport data import, real payment activation or live-feed activation occurred.


## Session continuation update — 23 December 2026 (PR #60–#61)

- [x] PR #60 merged: continuity checkpoint covering PRs #54, #58 and #59. Merge commit: `8ef1278da790054f357954b0b2518233c8706525`. Site quality, Secret scanning and CodeQL passed on exact head `66a4547755a50d67e22be67f675cec95a0040325`.
- [x] PR #61 merged: linked the 2024–25 NT Estimates Committee transcript and historical funding evidence from the national jurisdiction source register, while distinguishing the 2024–25 named recipient cohort, 2025–26 expenditure records and November 2026 unnamed aggregate. Merge commit: `466b6fe917196aeea59834ead964c762a1b1b058`. Site quality, Secret scanning and CodeQL passed on exact head `471143b85a78d6f8a22e39c79fd76910128e3963`.
- [x] Verified both PRs are closed and merged; latest verified main checkpoint: `466b6fe917196aeea59834ead964c762a1b1b058`.
- [ ] Continue Australian governance identity verification and local/regional club source coverage. Funding cohorts, sector aggregates, participation directories and formal recognition registers remain separate evidence classes.
- Discover Sports remains Australia-only. This work was documentation-only: no sport/club data import, canonical ID or affiliation changes, remote D1 migration, production deployment, live-feed activation or real payment activation.


## Session continuation update — 23 December 2026 (PRs #62–#63)

- [x] PR #62 merged: continuity register records verified merges #60 and #61. Squash merge commit: `d6769712f27d900f21cfdc99bcf27a71ae4d2cb0`. Site quality checks (run `51253460848`), Secret scanning (run `51253460844`) and CodeQL (run `51253460947`) all completed successfully on exact head `b5e22cb3831febf563bbe91d4c212f3cf068d3fe`.
- [x] PR #63 merged: added the ASC Sporting Schools Find a club page as a supplementary national club-discovery source. Squash merge commit: `e79087d1004a05f51f54a06b3320e924d8f7ee8d`. Secret scanning (run `51253585823`), Site quality checks (run `51253585918`) and CodeQL (run `51253585821`) all completed successfully on exact head `bd0c035800f0f389b661a042034b4a9acf77cb4d`. The ASC page states partnership with more than 40 NSOs/NSODs and links sport-specific club resources; it is a discovery aid, not a complete club directory, recognition/funding proof or assurance of uniform geographic coverage.
- [ ] Continue candidate-level Australian club discovery using the linked national organisation finders and state/territory sources. Verify each organisation's current status, club-finder coverage, geographic scope, entity identity and usage terms before any candidate is considered for import.
- No club or sport records imported, edited, deleted or re-keyed by PRs #62–#63. No canonical affiliations, production feeds, payments, remote D1 migrations or production deployments activated. Discover Sports remains Australia-only.


## Session continuation update — 23 December 2026 (PRs #65–#66)

- [x] PR #65 merged: documented the 45 sport/activity link labels on the ASC Sporting Schools Find a club page, with destination and rights/coverage verification cautions. Squash merge commit: `af11fe6864ba8f120ea98bd594b4243e6f3f9a89`. Site quality checks, Secret scanning and CodeQL all passed on exact head `e37155a1086d27181d4b36a5c4002c0f1fe704c1`.
- [ ] PR #66: cross-checks the ASC Help Centre's 3 August 2026 statement of more than 45 NSO partners against the Find a club page's more than 40 NSO/NSOD wording and 45 displayed activity labels. These are not interchangeable counts; no exact unique partner total is inferred.
- Continue Australian club-finder destination review and identity-level verification before any candidate import. Discover Sports remains Australia-only. No club/sport records, canonical IDs or affiliations changed; no production deployment, remote D1 migration, live feed or real payment activation.


## Session continuation update — 23 December 2026 (PRs #66–#67)

- [x] PR #66 merged: distinguished ASC Find a club page's more-than-40 NSO/NSOD wording from the Help Centre's more-than-45 NSO wording and from the 45 displayed sport/activity link labels. Squash merge commit: `a1e17ab5eb9d5b01038213a9ff799f6fbf08888c`. Site quality checks, Secret scanning and CodeQL all passed on exact head `a507443ee30451c4a1b381971113fc56fb80045b`.
- [ ] PR #67: records a three-destination capability spot-check (PlayFootball, Play Cricket and Tennis Australia Play Tennis) and explicitly limits what can be inferred about club-finder coverage and source totals.
- Continue the 45-destination audit one source at a time. Do not treat a link as a searchable club database or its aggregate as a club count without evidence. No club/sport records imported or modified; Australia-only Discover Sports remains in force. No production deployment, remote D1 migration, live feed or real payment activation.


## Inclusive discovery source review — 23 December 2026

- [ ] Follow-up research branch: research/inclusive-sport-discovery-pathways-dec-2026 records Sport4All Where I Can Play, Disability Sports Australia Get Started in Sport and the ASC Australian Sports Directory as complementary but non-interchangeable inclusive discovery/governance sources.
- Preserve provider/entity type, participation role, disability/inclusion evidence, ASC recognition and funding as separate fields. A welcome statement or directory listing is not a venue-level accessibility audit or proof of current availability.
- PR #67 remains the separate three-destination ASC finder capability sample; its exact-head CodeQL check was still in progress at this checkpoint.
- No records imported or changed; Australia-only Discover Sports restriction remains.


## DSA jurisdiction pathway audit — 23 December 2026

- [x] PR #68 merged: inclusive discovery source review. Squash merge commit: d6a40d8b99314849f747a302a820dc8c50f7cdfe; all three required checks passed on exact rebased head 1c1ee22bc9588ddaf83c89b11957565454be60a5.
- [ ] Follow-up branch research/dsa-jurisdiction-pathway-audit-dec-2026: audits all eight state/territory links on Disability Sports Australia's Find sport in your state page. Distinguishes aaaplay and WADSA's searchable activity directories from general government portals and the NT delivery organisation; SA destination retrieval remains unverified.
- Preserve jurisdiction-specific source type and entity distinctions. Do not treat these routes as equivalent club databases, complete rosters, or venue accessibility guarantees.
- No records imported or modified; Discover Sports remains Australia-only; no production deploy, D1 migration, live feeds or payments activated.


## South Australia inclusive discovery follow-up — 23 December 2026

- [x] PR #69 merged: DSA eight-jurisdiction pathway audit. Squash merge commit: `500daa1db251da48d3174ee3500bb5a945ca4d7c`; Site quality checks, Secret scanning and CodeQL all completed successfully on exact head `16c89ae06ce6e8727640dc94eb05de4c07bde292`.
- [ ] Follow-up research branch `research/sa-inclusive-discovery-pathways-dec-2026`: records the SA ORSR Find a Sport/Recreation Organisation directory and Estara's Wheelchair Community Sports SA Hub as distinct discovery pathways, alongside Sport4All Where I Can Play.
- Preserve directory, policy, program, provider, governing-body and club distinctions. No accessibility guarantee, formal recognition, funding or current availability should be inferred from a listing.
- No club/sport/provider records imported or modified; Discover Sports remains Australia-only. No production deployment, D1 migration, live-feed activation or payment activation.


## South Australia club-network and inclusion-plan source audit — 23 December 2026

- [x] PR #70 merged: South Australia inclusive discovery pathways. Squash merge commit: `859bcf53d37e988063ae38923da279b98e4f0da9`; Site quality checks, Secret scanning and CodeQL passed on exact head `0c136b033d08c38a65d56b7f3091820ed856dcaa`.
- [ ] Follow-up branch `research/sa-club-network-and-daip-source-audit-dec-2026`: documents Clubs SA's location-based licensed-club finder as a mixed sporting/community club network, not a sports-only directory; records the ORSR DAIP page's conflicting 2026–2029 body statement and 2025–2029 heading/PDF label.
- Keep Clubs SA membership separate from state association affiliation, formal recognition, funding and competition status. Do not interpret its 460+ member claim as a sports-club or SPORTS ONE record count.
- No club/sport/provider records imported or modified. Discover Sports remains Australia-only; no production deployment, D1 migration, live feeds or payment activation.


## South Australia local council club discovery follow-up — 23 December 2026

- [x] PR #71 merged: Clubs SA mixed licensed/community club network and ORSR DAIP date-label discrepancy documented. Squash merge commit: `3d0e271f8513bd3c8c31bfa1b8ce19e2c1306667`; Site quality checks, Secret scanning and CodeQL all passed on exact head `9726ac14ab397bc0dcd37ba00eadc9dd6e41d42b`.
- [ ] Follow-up branch `research/sa-port-adelaide-enfield-club-finder-audit-dec-2026`: documents City of Port Adelaide Enfield Find a sports club and structured Activities Register as one local council discovery source. Directory headline is 150+ clubs across 30+ activities; retrieved register view shows 146 sports-club entries, 20 per page. Do not add the two presentations together or generalise the council count statewide.
- Keep activity labels, club identity, association/provider/facility types, venue and official website distinct. Repeated names across activity categories require candidate-level verification, not automatic deduplication. PAE Sport Network membership is not formal sporting-body recognition or proof of funding.
- No club/sport/provider records imported or modified. Discover Sports remains Australia-only; no production deployment, D1 migration, live feeds or payment activation.



## Victoria council club-discovery source review — 23 December 2026

- [x] PR #72 merged: documented City of Port Adelaide Enfield's local Find a sports club page and structured Activities Register as two presentations of one council-area source. Squash merge commit: `002c6554166910070219148aecb1aa4e17e9675d`. Site quality checks, Secret scanning and CodeQL all passed on exact head `3d501e1bb5c132f82add79324a905b265c052d5c`.
- [ ] Follow-up branch `research/vic-council-club-discovery-audit-dec-2026`: records Nillumbik, Glen Eira and Stonnington council directories as local discovery sources, while keeping Sport and Recreation Victoria's recognised SSA list and recognition policy as separate governance evidence.
- Council headline counts are source-published context, not unique club totals, SPORTS ONE counts or statewide coverage. Verify identity, LGA locality, entity type, current official destination, duplicate candidates and source rights before any import.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.



## Nillumbik directory cross-check — 23 December 2026

- [x] PR #73 merged: Victorian council directory source review. Squash merge commit: `1679b8a08c9284c2321f6d3189b8017fa780d771`; Site quality checks, Secret scanning and CodeQL passed on exact head `3fd091695b3e21bced055f7a7a078f4b894ac090`.
- [ ] Follow-up branch `research/nillumbik-community-directory-crosscheck-dec-2026`: compares Nillumbik Shire Council's local sports club directory with its broader Community and Services Directory and the complementary NICE community directory. The three sources have different scope, maintainers and entity types; absence from one is not evidence of inactivity or exclusion from the LGA.
- Preserve locality, sport subgroup, club/association/facility/program/community-group type and source-maintainer evidence. Do not interpret directory field indicators as permission to republish contact data.
- No club/sport/provider records imported or modified. Discover Sports remains Australia-only; no production deployment, remote D1 migration, live feeds or payments activated.


## Additional Melbourne council directory audit — 23 December 2026

- [x] PR #74 merged: Nillumbik local sports directory cross-check against the council's broader Community and Services Directory and NICE Community Directory. Squash merge commit: `161f50cbf9df7cda2e4b4aa7a10fc4052cb5555c`; Site quality checks, Secret scanning and CodeQL all passed on exact head `0067d14ce0e116003223eb8bc201633c3c7fed4a`.
- [x] PR #75 merged: Banyule, Boroondara, Darebin and Yarra council club/activity discovery pages, with their different formats and limitations. Squash merge commit: `60b0204fda641c2d2554eb6039d4453a96d14d3e`; Site quality checks, Secret scanning and CodeQL all passed on exact head `e47700c3e64012d2242f0394bff6ef3f7511b1aa`.
- Preserve council accreditation, inclusive program labels, club identity, facility/tenant relationships and formal state/national recognition as separate evidence. Darebin's around-60 tenant statement and any map/category totals are source context, not SPORTS ONE counts.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Further Victorian council source checkpoint — 23 December 2026

- [ ] Follow-up branch `research/vic-council-discovery-pathways-dec-2026-b`: adds Moonee Valley's sport-grouped local sports club directory, Melton's sport/activity category-to-directory pathway and Monash's community-managed directory. The three sources have different maintenance models and entity scopes.
- Moonee Valley displays direct contact fields; preserve the privacy/rights gate and do not bulk-copy personal contact details. Melton's categories include non-club providers and activities. Monash's directory total is across all community categories and is not a sports-club count; listings are supplied by community groups and Council disclaims responsibility for inaccuracies.
- No club/sport/provider records imported or modified. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Frankston, Hume and Wyndham — 23 December 2026

- [x] PR #76 merged: Moonee Valley, Melton and Monash council discovery pathways and associated classification/privacy safeguards. Squash merge commit: `f0e8058d1a44b7fb20da470ff1c5d8c982c466e9`. Site quality checks, Secret scanning and CodeQL all passed on exact head `5c93bb80937958a988c5431297e50c1137499d92`; GitHub confirms closed/merged.
- [ ] Follow-up branch `research/vic-frankston-hume-wyndham-sources-dec-2026`: records Frankston's sport-grouped and All Abilities pathways, Hume's sport-grouped mixed-entity directory, and Wyndham's provider/activity map with periodic updates.
- Keep club, association, league, program, provider, facility, academy and activity-class records distinct. An inclusive program listing is not an accessibility certification; a provider map is not a clubs-only register or proof of current availability.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Casey and Whittlesea — 23 December 2026

- [ ] Follow-up branch `research/vic-casey-whittlesea-discovery-dec-2026`: documents City of Casey's club/facility discovery routes and City of Whittlesea's broad community directory plus sport-specific tennis, soccer, football/cricket and athletics pathways.
- Casey Fields' 11 grassroots clubs across nine sports is a precinct-specific council statement, not a Casey-wide or SPORTS ONE count. Separate community tenants from elite partners, events, schools, associations and facility users.
- Whittlesea's community directory is broad and organisation-maintained; its displayed result total is not a sports-only count. Sport/facility pages may expose seasonal home-club relationships, personal contact fields or multiple entity levels; verify identity, current status, locality, privacy/rights and entity type before any import.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Whitehorse, Maroondah and Knox — 23 December 2026

- [ ] Follow-up branch `research/vic-whitehorse-maroondah-knox-sources-dec-2026`: records Whitehorse's restricted community directory and sporting-reserve/club pathway, Maroondah's broad organisation-maintained Community Directory, and Knox's sports-specific directory plus wider community and women/girls/non-binary participation pathways.
- Whitehorse's 250+ sport/recreation-club statement and Maroondah's 605 all-category directory results are source context, not SPORTS ONE totals or verified unique club counts. Knox's program and facility listings must be distinguished from club entities.
- Preserve entity type, locality, directory eligibility, maintenance model and source date. Do not bulk-copy personal contact details or infer accessibility certification/current availability from inclusion-program listings.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Kingston and Bayside — 23 December 2026

- [ ] Follow-up branch `research/vic-kingston-bayside-sources-dec-2026`: documents Kingston's searchable multi-category Community Directory and facility-to-club discovery links, plus Bayside's dated Healthy Ageing Guide and historical open-space planning/consultation sources.
- Kingston's 121-result community directory total spans multiple categories; Bayside's 2023 guide and 2012 strategy are not current complete club registers. Bayside's 140+ figure is dated consultation context, not a verified current unique-club total or SPORTS ONE count.
- Preserve entity type, source date, locality and maintenance model. Verify candidate identity and current official club destination before import; do not bulk-copy personal contacts or infer accessibility certification from source-reported features.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Port Phillip, Yarra, Hobsons Bay and Maribyrnong — 23 December 2026

- [ ] Follow-up branch `research/vic-portphillip-yarra-hobsonsbay-maribyrnong-dec-2026`: document Port Phillip's sports directory/community directory/reserve pathways; Yarra's physical-activity map and seasonal allocation criteria; Hobsons Bay's multi-category directory and club/facility guidance; Maribyrnong's reserve pages, sports-ground status and Active Maribyrnong Guide.
- Port Phillip's 120+ sporting-club statement and Hobsons Bay's 420 community-directory results are source context, not SPORTS ONE counts. Yarra's interactive map is broader than incorporated clubs. Maribyrnong guide rows with missing club names are venue/activity leads only.
- Preserve entity type, locality, source date, seasonal status, directory maintenance model and evidence provenance. Reverify current club identity and official destination before considering any record import.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## City of Melbourne and Albert Park sports discovery pathways — 23 December 2026

- [ ] Follow-up branch `research/vic-city-of-melbourne-sport-sources-dec-2026`: record City of Melbourne's 2024–2027 Fair Access allocation policy, Royal Park planning/participation context, 2025 supporting report, Parks Victoria's Albert Park community sport page/contact-list pathway, and YMCA Victoria's Active Melbourne venue-management role.
- City of Melbourne facility-allocation policy is not a club register. Royal Park's reported 4,500 club members is park-specific planning context. Parks Victoria's Albert Park report of around 42 clubs is venue-specific and must remain separate from City of Melbourne municipal coverage.
- Preserve ownership/management jurisdiction, venue, seasonal allocation, tenant/user, club and association as distinct entities. Recheck policy after 2027 and contact-list currency/rights before reuse.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Merri-bek and Greater Dandenong — 23 December 2026

- [ ] Follow-up branch `research/vic-merri-bek-greater-dandenong-dec-2026`: documents Merri-bek's sport-grouped Find a Sport directory and sportsground/tenant pages, plus Greater Dandenong's sport/suburb club map and seasonal sporting-clubs/grounds page.
- Merri-bek's directory spans many sports but includes associations and multi-sport organisations; its grounds pages distinguish tenant clubs, facilities, school sites and casual users. Greater Dandenong reports 100+ seasonal sporting organisations across 30 reserves; this is council-reported seasonal-use context, not a verified unique-club or SPORTS ONE count.
- Preserve locality, entity type, tenant/facility relationship, source date and official club destination. No bulk-copying personal contacts; no import based solely on a map marker or venue listing.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Manningham — 23 December 2026

- [ ] Follow-up branch `research/vic-manningham-sport-sources-dec-2026`: records Manningham Council's A–Z/searchable local sports-club discovery page, Active Manningham facility inventory and sport/all-abilities program pages as complementary sources with different entity scopes.
- Council's 100+ recreation/sporting-club headline is source context, not a verified unique-club or SPORTS ONE count. The council directory includes clubs, associations, state bodies, activity groups, walking groups, Scouts/Guides, venues and programs; classify candidate type and verify locality/current status before import.
- Active Manningham facilities are council-owned and managed in partnership with Aligned Leisure. Keep owner, operator, facility, resident club/association, competition user and casual program distinct. All-abilities programs are discovery leads, not accessibility certifications.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Brimbank — 23 December 2026

- [ ] Follow-up branch `research/vic-brimbank-sport-sources-dec-2026-rebased`: records Brimbank's legacy Recreation Groups and Sports Clubs directory, Council sports/leisure facility pathways, In2Sport registered-club program and dated Sports Facility Development Plan.
- The Brimbank Community Directory displays a retirement notice and says new submissions for non-Council listings are no longer accepted. Treat its current entries as a legacy discovery snapshot; this is not evidence that listed clubs have closed. Current Council sport/fitness pages and In2Sport are separate discovery pathways and should be rechecked before candidate research.
- In2Sport's registered clubs form a program-specific eligibility cohort, not a complete local-club register or universal recognition list. Brimbank's 2023 plan reports more than 70 clubs and associations as dated planning context only; do not interpret it as a current unique-club total or SPORTS ONE count.
- Keep Council-owned facilities, resident associations/clubs, operators and casual users separate. No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.


## Victorian council discovery follow-up — Yarra Ranges — 24 December 2026

- [ ] Follow-up branch `research/vic-yarra-ranges-sport-sources-dec-2026`: records Yarra Ranges Council's mixed Community Directory pathway, Parks & Recreation asset search, individual reserve/club leads, and the Active Yarra Ranges six-facility operating model.
- Community Directory is broad and community-submitted; sports/recreation clubs are one category among many community groups. Parks & Recreation results combine reserves, pools, playgrounds and sports grounds; its displayed 124 results are not a club count.
- Active Yarra Ranges covers six Council-owned aquatic/leisure facilities managed by Aligned Leisure from 1 July 2026. Keep asset owner, facility operator, facility, resident clubs/associations, program/activity and casual users distinct. Accessibility observations must be feature-specific and not generalized into club-level certification.
- No club/sport/provider records imported or modified; no canonical IDs or affiliation edges created. Discover Sports remains Australia-only. No production deployment, remote D1 migration, live-feed activation or real payment activation.
