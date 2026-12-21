# SPORTS ONE API gateway

This folder contains a Cloudflare Worker API gateway for API-FOOTBALL v3. It keeps the provider key on the server and exposes a small, stable set of read-only endpoints.

## Routes

| Route | Purpose | Cache |
|---|---|---:|
| `GET /api/health` | Service and provider-key configuration check | none |
| `GET /api/football/live` | All currently live football fixtures | 15 seconds |
| `GET /api/football/fixtures?date=YYYY-MM-DD&timezone=Australia/Melbourne` | Fixtures for a date | 120 seconds |
| `GET /api/football/fixture?id=FIXTURE_ID` | One fixture; provider response includes available embedded match details | 30 seconds |

The gateway validates input, allows GET/OPTIONS only, applies an origin allowlist, returns consistent JSON errors, and caches successful provider responses using the Workers Cache API. It does not expose arbitrary upstream URLs or accept a provider key from the browser.

## Deploy

1. Create a Cloudflare account and install Wrangler locally: `npm install --save-dev wrangler`.
2. From this directory, authenticate with `npx wrangler login`.
3. Create an API-FOOTBALL account and choose a plan that covers the leagues and usage you need. A key is required; do not put it in the repository or frontend.
4. Set the encrypted secret: `npx wrangler secret put API_FOOTBALL_KEY`.
5. Edit `wrangler.toml` and set `ALLOWED_ORIGINS` to the exact deployed website origin(s). Keep localhost only for development.
6. Deploy: `npx wrangler deploy`.
7. Open `https://YOUR-WORKER-DOMAIN/api/health`. Confirm `providerConfigured: true`, then test the live and date routes.

For local development, run `npx wrangler dev` from this directory. The default allowlist includes localhost port 8000.

## Provider and quota notes

SPORTS ONE is currently a static GitHub Pages site. This Worker is a separately deployed backend; committing it does not deploy it. API-FOOTBALL is a commercial provider with account-specific quotas and competition coverage. Its documentation describes fixture/live data refreshes and notes that some competitions may not have live coverage. Tune polling and cache durations to the selected plan; do not poll every visitor independently. The Worker currently supports football only. Cricket, basketball and tennis remain on their existing TheSportsDB schedule integration until a suitable licensed provider and coverage are selected.

## Security / production checklist

- Keep `API_FOOTBALL_KEY` as a Cloudflare secret only.
- Restrict `ALLOWED_ORIGINS` to the real site origin(s).
- Add a Cloudflare rate-limiting rule before promoting the endpoint publicly; origin checks alone are not user authentication.
- Monitor provider quota and upstream 429 responses.
- Review provider terms, competition rights, display attribution and commercial-use terms before launch.


## Club enquiry intake (Cloudflare D1)

The Worker supports POST /api/clubs/enquiries. It validates a club enquiry and stores it in D1; it does not create memberships, confirm trial bookings or process payments.

1. Create a D1 database: npx wrangler d1 create sports-one.
2. Copy the returned database ID into the commented D1 binding in wrangler.toml and uncomment it.
3. Apply the schema: npx wrangler d1 migrations apply sports-one --remote.
4. Deploy the Worker again: npx wrangler deploy.
5. Check GET /api/health; it should report enquiriesConfigured: true.
6. In clubs.html, set the sports-one-api meta tag content to the deployed Worker base URL (for example, https://your-worker.your-subdomain.workers.dev). Do not include a trailing slash.

The endpoint validates field lengths, email and enquiry type, rejects oversized/non-JSON requests, uses parameterized D1 inserts, restricts browser origins with ALLOWED_ORIGINS, and returns a reference on successful storage. A honeypot is a basic spam measure only: before public launch, add a Cloudflare rate-limiting rule and preferably Turnstile verification. CORS is not authentication. Enquiries contain personal information; publish a privacy notice and retention period, restrict D1 access, and establish a deletion process. No public enquiry-list endpoint or admin dashboard is included in this milestone.


## Private club enquiry administration

A private dashboard shell is available at `/admin.html`. It is not a public enquiry viewer: the API returns personal records only after Cloudflare Access authentication and a second Worker-side JWT verification.

### Configure before use

1. Deploy the Worker and create/apply the D1 migration as described above.
2. In Cloudflare Zero Trust, create an Access self-hosted application for the Worker hostname and protect the path `/api/admin/*`. Use an Allow policy restricted to the administrator email addresses. Do not use a public/bypass policy.
3. Set Worker variables:
   - `CF_ACCESS_TEAM_DOMAIN`: your Cloudflare Access team issuer origin, e.g. `https://your-team.cloudflareaccess.com` (no trailing slash required).
   - `CF_ACCESS_AUD`: the Access application's AUD tag.
   - `ADMIN_EMAILS`: comma-separated exact administrator email addresses.
4. Set the `sports-one-api` meta tag in `admin.html` to the deployed Worker base URL. Keep the website origin in `ALLOWED_ORIGINS`.
5. Open the GitHub Pages admin page and sign in when redirected by Cloudflare Access. Test with an allowed account and a non-allowed account.

The API provides `GET /api/admin/club-enquiries?status=all|new|contacted|closed&limit=50` and `PATCH /api/admin/club-enquiries/{reference}` with JSON `{"status":"new|contacted|closed"}`. Results are capped at 100 records per request. There is no delete endpoint. The Worker validates the Access JWT signature against the team's published signing keys and checks issuer, audience, expiry and the configured email allowlist. CORS is not authentication; the JWT check is mandatory. Protect the admin API path with Access as well, keep the allowlist narrow, and do not share admin sessions.

The dashboard is a static shell and can be visible on GitHub Pages, but enquiry data and status changes remain inaccessible without the Access-protected API. Cross-site Access cookie behavior depends on browser privacy settings; for production, a custom domain with the dashboard and API on the same site is recommended. The feature is not live until the Worker, D1 binding, Access application, variables and dashboard API URL are configured.
