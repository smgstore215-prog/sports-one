/**
 * SPORTS ONE API gateway — Cloudflare Workers.
 * Provider: API-FOOTBALL v3. Keep API_FOOTBALL_KEY in Worker secrets.
 */
const API_BASE = "https://v3.football.api-sports.io";
const ALLOWED_PATHS = new Set(["/fixtures"]);

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "http://localhost:8000,http://127.0.0.1:8000")
    .split(",").map(value => value.trim()).filter(Boolean);
  if (!origin) return {};
  if (!allowed.includes("*") && !allowed.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": allowed.includes("*") ? "*" : origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function validDate(value) {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value || "")) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function providerRequest(url, env, ctx, ttl, request) {
  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: "GET" });
  const cached = await cache.match(cacheKey);
  if (cached) {
    const headers = new Headers(cached.headers);
    headers.set("X-Sports-One-Cache", "HIT");
    return new Response(cached.body, { status: cached.status, headers });
  }

  const upstream = await fetch(url.toString(), {
    method: "GET",
    headers: { "x-apisports-key": env.API_FOOTBALL_KEY, "Accept": "application/json" }
  });
  const body = await upstream.text();
  let payload;
  try { payload = JSON.parse(body); }
  catch { return json({ error: "The sports provider returned an invalid response." }, 502); }

  if (!upstream.ok) {
    return json({
      error: "The sports provider request failed.",
      providerStatus: upstream.status,
      details: payload.errors || undefined
    }, upstream.status === 429 ? 429 : 502);
  }
  if (payload.errors && Object.keys(payload.errors).length) {
    return json({ error: "The sports provider reported an API error.", details: payload.errors }, 502);
  }

  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=" + ttl,
    "X-Sports-One-Cache": "MISS"
  });
  const response = new Response(JSON.stringify(payload), { status: 200, headers });
  const cacheCopy = response.clone();
  ctx.waitUntil(cache.put(cacheKey, cacheCopy));
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request, env);
    if (cors === null) return json({ error: "Origin not allowed." }, 403);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        ...cors, "Access-Control-Max-Age": "86400"
      }});
    }
    if (request.method !== "GET") return json({ error: "Only GET requests are supported." }, 405, cors || {});
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return json({ service: "sports-one-api", status: "ok", providerConfigured: Boolean(env.API_FOOTBALL_KEY) }, 200, cors || {});
    }
    if (!url.pathname.startsWith("/api/football/")) return json({ error: "Route not found." }, 404, cors || {});
    if (!env.API_FOOTBALL_KEY) return json({ error: "Football provider is not configured. Set the API_FOOTBALL_KEY Worker secret." }, 503, cors || {});

    let upstreamUrl;
    let ttl;
    if (url.pathname === "/api/football/live") {
      upstreamUrl = new URL(API_BASE + "/fixtures");
      upstreamUrl.searchParams.set("live", "all");
      ttl = 15;
    } else if (url.pathname === "/api/football/fixtures") {
      const date = url.searchParams.get("date");
      if (!validDate(date)) return json({ error: "A valid date=YYYY-MM-DD query parameter is required." }, 400, cors || {});
      upstreamUrl = new URL(API_BASE + "/fixtures");
      upstreamUrl.searchParams.set("date", date);
      const timezone = url.searchParams.get("timezone");
      if (timezone) {
        if (timezone.length > 64 || !/^[A-Za-z_+-]+(?:\\/[A-Za-z0-9_+.-]+)*$/.test(timezone)) {
          return json({ error: "Invalid timezone." }, 400, cors || {});
        }
        upstreamUrl.searchParams.set("timezone", timezone);
      }
      ttl = 120;
    } else if (url.pathname === "/api/football/fixture") {
      const id = url.searchParams.get("id");
      if (!/^\\d{1,12}$/.test(id || "")) return json({ error: "A numeric fixture id is required." }, 400, cors || {});
      upstreamUrl = new URL(API_BASE + "/fixtures");
      upstreamUrl.searchParams.set("id", id);
      ttl = 30;
    } else {
      return json({ error: "Route not found." }, 404, cors || {});
    }

    try {
      const response = await providerRequest(upstreamUrl, env, ctx, ttl, request);
      const headers = new Headers(response.headers);
      Object.entries(cors || {}).forEach(([key, value]) => headers.set(key, value));
      return new Response(response.body, { status: response.status, headers });
    } catch (error) {
      return json({ error: "Sports data is temporarily unavailable." }, 502, cors || {});
    }
  }
};
