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

## Next development milestones

1. Add cricket, basketball and tennis sport hubs.
2. Add a backend/API layer and select a licensed live-score provider.
3. Add match detail pages, deployment, accessibility checks and automated tests.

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
└── README.md
```
