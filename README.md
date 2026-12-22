# SPORTS ONE

> **App design preview:** [Open the responsive SPORTS ONE mobile app layouts](prototypes/app-design/index.html) — Home, Live & Match Centre, Discover, Training and Athlete Profile. [Integrated demo hub](demo/index.html).\n>\n> **Integrated demo:** [Open the SPORTS ONE product demo](demo/index.html) — existing homepage, sport hubs, clubs directory, account prototypes and project scope documents in one place. [Explore all 3 restored live-sports capabilities and 20 approved modules](demo/features.html). When GitHub Pages deployment is enabled, the public demo URL is `https://smgstore215-prog.github.io/sports-one/demo/`.

A responsive first-step homepage for **SPORTS ONE — Australia-first sports discovery, built on a global-ready product architecture**.

## GitHub Pages demo deployment

The integrated preview is in [demo/index.html](demo/index.html), with the searchable [feature explorer](demo/features.html). The deployment workflow is [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

**One-time repository setup:** open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Then open **Actions → Deploy SPORTS ONE GitHub Pages demo → Run workflow**, select `feature/sports-one-master-scope-ui-v1`, and run it. Subsequent pushes to that feature branch trigger the workflow automatically. The expected project-site URL is `https://smgstore215-prog.github.io/sports-one/demo/`; use the deployment's reported page URL as the source of truth. This preview is not a production release, and PR #4 is intentionally not merged by this workflow.


## What's included

- Responsive landing page for desktop and mobile\n- Responsive mobile-app design preview with five interactive screen layouts
- Navigation to scores, news, fixtures, a searchable 51-category sport directory and platform services
- Match-centre cards with clearly labelled illustrative/sample results
- Fixture list with sport filters and date navigation
- Football hub with featured Premier League, La Liga, Bundesliga, Serie A and Ligue 1 schedules/results plus a country-filtered football competition catalogue loaded from TheSportsDB; fixture timestamps carrying an explicit timezone are converted to the visitor's device timezone, while timezone-unspecified provider times remain labelled as provider time
- League standings and clickable team profiles where TheSportsDB coverage is available
- Dedicated cricket, basketball and tennis hubs with date navigation and sport-filtered event schedules; cricket, basketball and tennis hubs also offer country-filtered competition catalogues and provider-listed upcoming/recent fixtures and results where available
- Individual match centre pages with event details, available score/result data, and on-demand timeline/statistics sections
- Featured story and editorial story cards
- Mobile navigation menu
- Multi-sport directory with category filters and search across team, racquet, combat, motorsport, outdoor and digital sports\n- Australia sports clubs directory with 473 public-source starter listings across selected regions of Victoria, New South Wales, Queensland, South Australia, Western Australia, Tasmania, the ACT and Northern Territory, with search, region/suburb/sport/type filters, contact details where published, and source links; listings without a confirmed region are explicitly labelled rather than assigned to a city by assumption; selected Brisbane listings have also had official club websites/contact details cross-checked
- Platform services catalogue covering live scores, fixtures, match centre, standings, profiles, news, favourites, alerts, media, tournaments and statistics
- Clear labels distinguishing available features, provider-dependent coverage and planned services
- No framework or build tools required

## Product scope, phased delivery and platform foundations

- [Complete feature and service coverage register](docs/FEATURE-COVERAGE-REGISTER.md) — preserves the full approved scope, including all 20 additional sports modules and three restored live-sports services.
- [Phased modules and platform foundations](docs/PHASED-MODULES-AND-PLATFORM-FOUNDATIONS.md) — separates later-phase capabilities from the foundations required first; no approved module is cancelled.
- [Unified Sports Data Model](docs/UNIFIED-SPORTS-DATA-MODEL.md) — canonical identity, aliases, provenance, geography and deduplication design.
- [Master pending-work continuity register](docs/PENDING-WORK-CONTINUITY-REGISTER.md) — carries all unfinished work across sessions.
- Discover Sports is Australia-only until Australian coverage is reviewed and explicitly accepted. International discovery is not enabled by the homepage country selector.
- The club quality audit supports human-readable output and a machine-readable JSON report: `node scripts/audit_clubs_directory.mjs --json`. Contract test: `node scripts/test_club_quality_audit.mjs`.

## Run locally

This is a static HTML preview. Open `index.html` in a browser, or serve the folder with any static web server.

For example, with Python:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Important data note

Scores, teams, headlines and fixture details currently shown are placeholders for layout demonstration. They are not live sports data. The fixture centre loads events for a selected date from TheSportsDB's free v1 `eventsday.php` endpoint. Visitors can move to the previous or next day or jump back to today. The page displays a clear empty or error state when no events are returned or the request fails. The provider documents dedicated live-score functionality as premium v2 functionality; the current free integration is not a real-time live-score feed. Cricket, basketball and tennis pages use the documented `eventsday.php` sport filter and may show empty results when provider coverage is unavailable.

## Match centre

Fixture cards link to `match.html?id=EVENT_ID`. The page requests the event record from TheSportsDB v1 `lookupevent.php`. Match results, timeline and statistics are requested only when their respective sections are opened, to avoid unnecessary API calls. These optional endpoints may return no data for some sports or events. The integration is best-effort and is not a real-time live-score service.


## Backend API gateway (new)

A Cloudflare Worker gateway is included in `backend/` for API-FOOTBALL v3 football data. It keeps the provider API key in an encrypted Worker secret and exposes:

- `GET /api/health` — service/configuration check
- `GET /api/football/live` — live football fixtures (15-second cache)
- `GET /api/football/fixtures?date=YYYY-MM-DD` — date fixtures (120-second cache; optional timezone)
- `GET /api/football/fixture?id=FIXTURE_ID` — a fixture and provider-available match details (30-second cache)

The Worker validates parameters, restricts browser origins using `ALLOWED_ORIGINS`, supports GET/OPTIONS only, and caches successful upstream responses. See [backend deployment instructions](backend/README.md).

**Deployment is not automatic:** the Worker must be deployed separately to Cloudflare, and an API-FOOTBALL key and suitable subscription/coverage are required. The key must be configured with `npx wrangler secret put API_FOOTBALL_KEY`; never commit it or place it in frontend JavaScript. The gateway currently covers football only. Existing public TheSportsDB schedule integrations for cricket, basketball and tennis are unchanged.

## Account backend staging gate

The account, role-review and organization-delegation APIs are an initial foundation, not a deployed production identity platform. Before enabling them for real users, follow the [isolated Cloudflare D1 staging and rollback verification plan](docs/STAGING-D1-INTEGRATION-PLAN.md). It requires a separate staging database and Access application, real D1 batch rollback tests, and browser authorization checks. The GitHub HTTP contract suite uses a deterministic D1 test double and does not replace these checks. No staging or production Cloudflare resources are provisioned by this repository workflow.

## Project structure

```
sports-one/
├── index.html
├── sports-data.js
├── football.html
├── football.js
├── cricket.html
├── basketball.html
├── tennis.html
├── sports-hub.js
├── match.html
├── match.js
├── backend/
│   ├── worker.js
│   ├── wrangler.toml
│   └── README.md
└── README.md
```

## Sports directory and services

Open `sports.html` from the homepage to browse the multi-sport directory. Open `clubs.html` to search the Australia sports clubs, academies, coaching providers and training facilities directory, currently containing 473 public-source starter listings. Coverage includes Victoria; selected Sydney Metro areas in New South Wales; selected Brisbane, Moreton Bay, Gold Coast and Sunshine Coast areas in Queensland; selected Adelaide Metro areas in South Australia; selected Perth Metro areas in Western Australia; selected Burnie, Sorell, East Coast, Launceston/Tamar and Hobart areas in Tasmania; Canberra-region sport organisations in the ACT; and selected Northern Territory clubs and sport providers. NSW entries draw from City of Parramatta and Waverley Council public club directories; Queensland entries draw from Queensland Government and City of Moreton Bay sources. South Australia, Western Australia, Tasmania, ACT and NT entries draw from relevant local council, government and sports association directories linked on the Clubs page. Coverage is selective, not a complete state or national register. Contact details are displayed only where published by the source; listings without a published phone, email, website or address are not assumed to have one. Every listing has a public source link in the directory. Victorian entries cover Melbourne, Ballarat and Central Highlands, Greater Geelong and Bellarine, Bendigo and Loddon Mallee, and Gippsland and Latrobe Valley, and are seeded from local-government and association sources including Moonee Valley, Glen Eira, Merri-bek, City of Ballarat, Greater Geelong, Athletics Victoria, Dragon Boat Victoria, Indoor Sports Victoria and RMIT. The directory includes region, suburb, sport and organisation-type filters, browser-local saved favourites, detailed organisation profile dialogs, side-by-side comparison for up to three selected listings, and a join / trial enquiry form that prepares an email to listed club contacts. Listings include public contact details and official links where found; reconfirm current information with each organisation before visiting or enrolling. Saved favourites are stored in the visitor’s browser and are not synced between devices. Profiles display only fields present in the directory; comparison does not infer or rank fees, age suitability, availability or service quality. The join / trial flow supports a Cloudflare Worker POST /api/clubs/enquiries endpoint backed by D1 for persistent intake once configured. Until the API base URL and D1 database are configured and deployed, it falls back to preparing an email in the visitor’s email application. Enquiries do not confirm bookings or complete registrations. Listings without a published email address show the organisation’s other available contact links instead. The directory is a starter set, not a complete register of every Victorian provider. It includes 140 searchable sport and discipline entries across team, racquet and precision, aquatic, endurance, combat, gymnastics and judged, equestrian and rural, motor/air/snow, adaptive/inclusive, and digital categories, with search and category filters. Some entries are related variants or participation pathways, not separate governing bodies. Football, cricket, basketball and tennis link to their current event hubs. Other categories are directory entries only until dedicated data coverage is connected.

The services catalogue describes live scores, fixtures, match centre, tables, team profiles, news, favourites, alerts, highlights, tournaments, player statistics and global competition coverage. It labels current, partial, provider-dependent and planned functionality honestly; it does not imply that unconnected services are already operational.


## Club enquiry administration

A private dashboard shell is available at [admin.html](admin.html). It displays and updates stored club enquiries only after Cloudflare Access is configured on the backend. The Worker verifies the Access JWT and checks an explicit administrator email allowlist before returning personal information or accepting status changes. See [backend/README.md](backend/README.md) for deployment and Access setup. This dashboard is not operational until the Worker and D1 database are deployed, Access variables and policy are configured, and the dashboard's API URL is set.


## Fan toolkit update

The homepage now includes a fan toolkit with quick links to the fixture calendar, favourite sports, Victoria club finder and full sports directory. Visitors can save or remove Football, Cricket, Basketball and Tennis as favourites; this preference is stored locally in that browser only and is not synced between devices. The homepage sports search filters those hub tiles. The fixture date view can export currently visible provider-returned fixtures as an `.ics` calendar file. The export uses the selected date and provider-returned event names/times; where a provider does not supply a time, the event is exported as an all-day entry. Calendar export is a convenience, not a guaranteed reminder or live update service.


## Australia-first delivery priority

SPORTS ONE is designed to support a worldwide audience over time, but current Discover Sports delivery is Australia-only. Complete and review Australian sport taxonomy, national/state governing-body mapping, local club discovery, competition-source mapping and data-quality coverage before adding any other country. Do not expose international country discovery as part of the active Discover Sports rollout until the Australian pass is accepted. The platform architecture may remain internationally extensible. Current data integrations are limited: TheSportsDB date-based events for selected sports and an undeployed Cloudflare API-FOOTBALL gateway for football. A sports category being listed does not mean every country or competition has a live feed. The clubs directory currently contains 473 selected Australian public-source starter listings across all states and territories; it is not yet a complete national or global directory. International club and academy listings are deferred until the Australian Discover Sports scope is complete and accepted.

Planned global platform foundations: city-level discovery; timezone-aware fixtures; multilingual UI; international club/academy directories; provider coverage and attribution tracking; and privacy, consent and data-retention practices appropriate to launch markets. The football hub now retrieves the provider's available soccer league catalogue and lets visitors filter those listed competitions by the country value supplied by TheSportsDB. This is limited to the provider's current catalogue and does not guarantee fixtures, standings or complete national coverage for every listed competition. Prioritise one region at a time and verify local data and legal requirements before publishing listings or accepting personal enquiries.


## Country discovery selector

The homepage and sports directory include a country selector with a global view and 24 country choices. The selected preference is stored in the visitor's browser using local storage and is not synced across devices. It currently personalises the discovery context only: it does not change event API queries, convert fixture time zones, or claim country-specific live coverage. Fixture feeds remain provider-dependent, and the current club directory covers selected Australian regions and remains incomplete while verified regional directories are expanded. The sports directory also displays curated country-based sport-category suggestions for the selected country; selecting a suggestion filters the directory search only. These suggestions are discovery shortcuts, not official popularity rankings, local competition listings or proof of country-specific event-feed coverage.


## Personal team watchlist

The homepage includes a device-local team watchlist. Visitors can follow up to 30 team names, remove teams, and filter fixture rows currently rendered on the homepage by matching those names. The list is stored in browser local storage under `sports-one-followed-teams-v1`; it is not synced, does not send push notifications, and does not imply live data coverage. The sports directory links back to this tool.

## Product quality and feature honesty

- Clearly distinguish sample scores, scheduled fixtures, completed results and verified live events. Never label sample content as live.
- Personalisation should be opt-in, locally stored until account sync is intentionally built, and easy to clear.
- Do not promise push alerts, video highlights, AI analysis, fantasy scoring or betting integrations until data rights, providers, moderation and operational services are in place.
- Prioritise reliable event coverage, time-zone clarity, favourite teams, accessible controls, fast mobile layouts and transparent data freshness before adding high-cost features.


## Security and privacy centre

Open [security.html](security.html) for public-facing security and privacy information, local browser preference disclosures, safer-browsing guidance, current backend deployment limitations, and responsible vulnerability reporting instructions. The page distinguishes repository code from protections active in production. Review it whenever data handling, hosting, backend deployment or reporting arrangements change.

The clubs directory has also been enriched with cross-checked contact details for selected Brisbane Metro, Moreton Bay, Gold Coast and Sunshine Coast organisations, using official club contact pages and the Queensland Government Play On provider directory. Contact information remains subject to change; users should confirm details with each organisation before attending or registering.

Selected Adelaide Metro club records have also been enriched with contact details from official club websites and contact pages. These are partial regional listings, and any contact information should be confirmed with the organisation before use.

Selected Perth Metro club records have also been enriched with contact details from official club websites, association directories and City of Canning-area sporting sources. These are partial regional listings; users should confirm contact details with each organisation before use.

Selected Burnie-area Tasmania listings have also been enriched with verified contact details from Burnie City Council, Tasmania Rugby, Tasmania Little Athletics and relevant club websites. Regional coverage remains selective, and users should confirm details directly with each organisation.

Further selected club records in the ACT, Northern Territory and Sorell / East Coast Tasmania have been enriched using official state sporting-body contact pages, Football Northern Territory's club directory, Sorell Council's community directory and Bowls Tasmania South. These remain selected regional listings rather than complete registers; users should verify details with each organisation.

Launceston / West Tamar and Hobart-area Tasmania records have also received selected contact updates from West Tamar Council, Elphin Sports Centre, Tasmania Little Athletics and the clubs' own websites. Some listings remain incomplete where no verified public contact was available.

Additional ACT contact details were verified against the official websites of Capital Football, Bowls ACT, Rowing ACT, Softball ACT, Volleyball ACT and ACT & Southern NSW Rugby Union. Only publicly published organisation-level contact channels have been added.

Further club-level contact verification: Mindil Aces Football Club (Northern Territory) contact details were checked against its public club contact page, and Hutchins Old Boys Football Club (Hobart) enquiry details were checked against The Hutchins School's Old Boys sport clubs directory. No parent-club contact details were copied onto unrelated affiliated teams.

Further contact-source updates: Nightcliff Cricket Club's secretary contact details were taken from its cricket-specific club page (not the parent sports club's general reception), and Dodges Ferry Cricket Club's official website link was confirmed through Sorell Council's community directory.

Northern Territory directory expansion: updated Baseball Northern Territory with its published office location, added Dinah Beach Cruising Yacht Association's official contact details, and updated Palmerston Cricket Club using its Play Cricket listing. Added PINT Football Club and Waratah Football Club as separate NT club records using their official club contact pages. Club-specific details are sourced separately; general parent-venue contacts are not attributed to unrelated member clubs.

Additional verified club-level contacts: Nightcliff Tigers Netball, Hockey, Baseball and Bowls club records now use their respective club-specific or association profile contacts rather than the Nightcliff Sports Club reception. Dodges Ferry Football Club and Sorell Football Club records now include phone and venue details from their official TidyHQ contact pages.


- Verified and completed the Pittwater Golf Club contact record in the Sorell & East Coast section using the club's official contact page (address and telephone).


- Expanded the selected Sorell & East Coast club directory with Dodges Ferry Horse Riding Club and South East Suns Netball Association, using Sorell Council's community directory for their public contacts. These remain selected regional listings, not a complete local register.


## Search engine discovery

The public site publishes a `robots.txt` file that points crawlers to the XML sitemap. The sitemap lists the public homepage, sport directory, current sport hubs, clubs directory and security information page. The administration shell is marked `noindex, nofollow` so crawlers can read and respect its indexing directive. Match-centre URLs are not listed because each page requires a provider event ID query parameter. Search engine indexing and ranking are controlled by the search providers and are not guaranteed by publishing these files.


## SPORTS ONE account API foundation

The feature branch adds an initial Cloudflare Access-authenticated account API and D1 migration for SPORTS ONE ID. See [platform foundation architecture](docs/PLATFORM-FOUNDATION-ARCHITECTURE.md), [master product scope](docs/MASTER-PRODUCT-SCOPE-v1.1.md), and [backend setup](backend/README.md). The new endpoints support a signed-in user's basic profile and personalized field / multi-sport preferences. They require a configured Cloudflare Access application, D1 database binding and applied migrations; committing the code does not deploy or configure these services. The current implementation is an initial foundation, not a complete public account sign-up and recovery system.


## Complete feature coverage

The complete no-omission checklist is [docs/FEATURE-COVERAGE-REGISTER.md](docs/FEATURE-COVERAGE-REGISTER.md). It inventories existing repository services, every core platform capability, all three restored live-sports requirements, all 20 approved sports modules, user roles and platform-wide security/privacy/accessibility/operations requirements. Use it with the [master scope](docs/MASTER-PRODUCT-SCOPE-v1.1.md) and [development roadmap](docs/DEVELOPMENT-ROADMAP.md) to track delivery. A catalogue card, mock-up, schema or unconfigured endpoint is not considered a completed service.


## Authorization and role controls

See [docs/ROLE-PERMISSION-MATRIX.md](docs/ROLE-PERMISSION-MATRIX.md) for the role catalogue, permission families, role lifecycle, organization scoping and sensitive-data access rules. Roles are explicitly granted and enforced server-side; onboarding preferences never grant permissions.


## Smart Hybrid Auto-Update foundation

The adopted update strategy is documented in [Smart Hybrid Auto-Update Architecture](docs/SMART-HYBRID-AUTO-UPDATE-ARCHITECTURE.md). The opt-in browser helper is [assets/js/smart-updates.js](assets/js/smart-updates.js), with a Node contract test in [scripts/test_smart_updates.mjs](scripts/test_smart_updates.mjs).

The helper supports conditional ETag refreshes, component callbacks, visibility-aware polling and online/offline status. It is intentionally not wired to pages until trusted endpoints and data-source contracts exist; current pages do not become live merely by adding this helper. Provider licensing, API deployment and freshness labelling remain required for live sports data.


Australia directory research sources and data-entry rules are tracked in [docs/AUSTRALIA-CLUBS-SOURCE-REGISTER.md](docs/AUSTRALIA-CLUBS-SOURCE-REGISTER.md). The current directory includes a first Melbourne Metro import batch from an official local-council source; this remains a starter directory, not a complete or independently verified statewide register.


## Australia-wide sports category coverage

See [SPORTS ONE — Australia-first sports category coverage](docs/SPORTS-CATEGORY-COVERAGE-AUSTRALIA.md) and [Australia national sport governance map](docs/AUSTRALIA-NATIONAL-SPORT-GOVERNANCE-MAP.md) and [Victoria state sport governance register](docs/VICTORIA-STATE-SPORT-GOVERNANCE-REGISTER.md) and [NSW state sport governance register](docs/NSW-STATE-SPORT-GOVERNANCE-REGISTER.md) and [Queensland state sport governance register](docs/QUEENSLAND-STATE-SPORT-GOVERNANCE-REGISTER.md) for the master sports taxonomy, national/state source hierarchy, per-sport coverage checklist and Australia-first delivery sequence. This is a coverage plan, not a claim that every sport already has verified clubs or live data.


## Membership, subscription and payment management

The complete approved specification is [docs/MEMBERSHIP-SUBSCRIPTION-PAYMENT-SPEC.md](docs/MEMBERSHIP-SUBSCRIPTION-PAYMENT-SPEC.md). It covers Free, PLUS, PRO, COACH, CLUB, ORGANISATION and FAMILY plans; Store and one-time purchases; Purchase Dashboard; subscriptions; payments, invoices and refunds; entitlements; family/gift membership; organisation billing; admin, analytics, security and launch gates. This is approved scope, not a claim that checkout or recurring payments are connected. Real payments remain blocked on provider selection/contracts, server verification, signed webhooks, pricing approval, tax/legal review and applicable Apple/Google policy review.

## Master pending-work continuity register

Use [docs/PENDING-WORK-CONTINUITY-REGISTER.md](docs/PENDING-WORK-CONTINUITY-REGISTER.md) at every development checkpoint. It retains Australia-first sports discovery, all sport categories, club/governance research, Smart Hybrid Auto-Update, account/staging/security work, live-sports rights, all existing modules and the newly approved Membership/Subscription/Payment scope. Items are not complete until evidence is recorded.
