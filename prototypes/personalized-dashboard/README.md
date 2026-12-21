# Personalized Dashboard UI Prototype

Open index.html directly in a browser. This is a static responsive design prototype with a client-side onboarding preference editor for primary field, multiple sports, skill level, goals and preferred language.

It does not connect to authentication, an API, a database, live sports data or production services. The live sports tile is a product-scope preview only; real scores, commentary and updates require a licensed provider integration.

See docs/MASTER-PRODUCT-SCOPE-v1.1.md for the current approved product scope and docs/DEVELOPMENT-ROADMAP.md for staged delivery.


## Optional account API connection

The prototype can load and save preferences through the authenticated Worker API when deployed on the same site as the API. Set the `sports-one-api` meta tag in `index.html` to the same-origin base URL (for example, leave it empty only when using preview mode). The Worker must be deployed, D1 migrations applied, and Cloudflare Access configured to protect `/api/v1/*`. The browser must be signed in through that Access application. Use a same-origin custom domain for the dashboard and API; cross-site Access cookie/CORS behavior is not configured by this prototype.

When the meta tag is empty, the page stays in preview mode and changes are not saved to an account. A preview-mode save is not account persistence.
