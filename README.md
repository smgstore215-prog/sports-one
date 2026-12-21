# SPORTS ONE

A responsive first-step homepage for **SPORTS ONE — Global Sports Super App**.

## What's included

- Responsive landing page for desktop and mobile
- Navigation to scores, news, fixtures and sports categories
- Match-centre cards with clearly labelled illustrative/sample results
- Fixture list with sport filters and date navigation
- Football hub with selectable Premier League, La Liga, Bundesliga, Serie A and Ligue 1 schedules/results
- League standings and clickable team profiles where TheSportsDB coverage is available
- Dedicated cricket, basketball and tennis hubs with date navigation and sport-filtered event schedules
- Individual match centre pages with event details, available score/result data, and on-demand timeline/statistics sections
- Featured story and editorial story cards
- Mobile navigation menu
- No framework or build tools required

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
