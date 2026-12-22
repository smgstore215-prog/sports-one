# SPORTS ONE — Smart Hybrid Auto-Update Architecture

**Status:** Adopted implementation direction; client foundation is a reusable prototype. No new auto-update feeds are live until their API endpoints, provider rights and deployment configuration are connected and tested.

## Product decision

Use a **Smart Hybrid Auto-Update System**. A page must not reload just because data might have changed. Update only the affected data/component when a source reports a change; otherwise keep the current rendered content and use cache validators to avoid downloading unchanged payloads.

Preserve the current static HTML site and Cloudflare Worker/D1 foundation. Introduce the system incrementally rather than migrating the site or claiming that every page is already dynamic.

## Update classes

| Class | Examples | Preferred mechanism |
|---|---|---|
| Live / near-real-time | Scores, match status, commentary, messages, notifications | Provider/webhook ingestion; push (WebSocket/SSE) where justified; bounded polling fallback |
| Change-based catalogue | Clubs, academies, sports directory, marketplace, event details | Version/ETag or updated-since checks; refresh only affected list/detail |
| Scheduled editorial | News, articles, course catalogue, competition calendars | Scheduled server-side ingestion and cache revalidation |
| User/event driven | Profile, preferences, saved items, training edits, bookings, payments | Update after successful mutation; invalidate affected cache keys |
| Mostly static | Help, rules, evergreen guides, legal pages | Long-lived cache with explicit content version and manual publish invalidation |

## Runtime behaviour

1. Fetch the initial view normally.
2. Revalidate only the subscribed data resource, never reload the whole page.
3. Send `If-None-Match` (and later `If-Modified-Since` where supported). A `304 Not Modified` means no UI update.
4. On changed content, update the relevant component and publish a local `sports-one:data-updated` event.
5. Pause background polling while the tab is hidden; resume with a revalidation when visible.
6. Respect offline/online state. Keep the last successfully rendered data with a visible freshness timestamp; revalidate after reconnect.
7. Apply exponential backoff with jitter on transient errors in production. Never tight-loop on errors or provider rate limits.
8. Deduplicate in-flight requests and cache by resource, user/role scope and locale. Never share private user data across identities.
9. Mutations update the UI only after server confirmation; invalidate related resources after successful writes.
10. Show source, last-updated time and stale/unavailable state for live sports data.

## Initial client foundation

`assets/js/smart-updates.js` provides opt-in, visibility-aware polling with ETag revalidation, online/offline awareness and component callbacks. It is deliberately inert until a page explicitly subscribes to a configured endpoint. It does not invent endpoints, generate sports data, or turn existing static pages into live pages by itself.

The initial helper is a polling foundation. Push transports (SSE/WebSocket), shared service-worker caching, retry/backoff policy, authentication-aware cache partitioning and server-side change notifications are later slices and must be tested before activation.

## Backend and data contracts

- Keep the Cloudflare Worker as the current integration edge; use D1 for platform-owned records.
- Define stable resource endpoints and response envelopes with `data`, `updatedAt`, `source`, and optional `version`/freshness metadata.
- Support ETags and conditional GETs. Use `Cache-Control` according to data sensitivity; private/account endpoints must not enter shared public caches.
- Provider polling/ingestion runs server-side, not independently in every visitor's browser. Respect API quotas, attribution, territory and competition rights.
- Use scheduled Worker triggers/queues for editorial/catalogue ingestion; use webhooks where a provider supports them.
- Push notifications should carry invalidation/resource identifiers, not sensitive payloads.
- Use idempotency keys and audit records for booking/payment/admin mutations.

## Page rollout

1. **Foundation:** client helper, contract tests, API response/ETag conventions and operational documentation.
2. **Australia discovery:** clubs and sports catalogue data quality, source verification, change-based refresh only after a trusted API is available. Keep Discover Sports Australia-focused until the Australian directory and experience are complete.
3. **Live sports:** licensed Australian competition/provider coverage first; ingestion, freshness labels, rate limits and live refresh.
4. **Account and community:** profile/preferences save-based updates, then messaging/notifications push.
5. **Remaining modules:** news/events/marketplace/bookings with scheduled or event-driven invalidation as appropriate.

## Operational safeguards

- No full-page auto-reload by default.
- Respect provider rate limits and contractual refresh windows.
- Gracefully show last-known data when offline, clearly marked stale.
- Do not present sample/demo scores as live.
- Log refresh outcomes and provider failures without logging tokens or private data.
- Monitor request volume, cache hit ratio, update latency and stale-data duration.
- Provide manual refresh as a fallback for users.
- Honour reduced-motion/accessibility and avoid disruptive layout shifts.

## Not yet complete

The reusable browser helper is not connected to production feeds. Existing static pages, account prototypes and provider integrations retain their current behaviour until each endpoint and page is explicitly migrated. Cloudflare Worker/D1 configuration and licensed sports data remain deployment/provider prerequisites.
