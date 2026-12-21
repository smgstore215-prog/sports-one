/**
 * SPORTS ONE API gateway — Cloudflare Workers.
 * Provider: API-FOOTBALL v3. Keep API_FOOTBALL_KEY in Worker secrets.
 */
const API_BASE = "https://v3.football.api-sports.io";
const ALLOWED_PATHS = new Set(["/fixtures"]);

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Cross-Origin-Resource-Policy": "same-site",
      ...headers
    }
  });
}

function hasRequestOrigin(request) {
  return Boolean(request.headers.get("Origin"));
}

function missingAdminWriteOrigin(request) {
  return request.method === "PATCH" && !hasRequestOrigin(request);
}
function isJsonContentType(request) {
  return (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase() === "application/json";
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "http://localhost:8000,http://127.0.0.1:8000")
    .split(",").map(value => value.trim()).filter(Boolean);
  if (!origin) return {};
  // Never reflect a wildcard origin: production APIs require exact origin matches.
  if (!allowed.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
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
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Resource-Policy": "same-site",
    "X-Sports-One-Cache": "MISS"
  });
  const response = new Response(JSON.stringify(payload), { status: 200, headers });
  const cacheCopy = response.clone();
  ctx.waitUntil(cache.put(cacheKey, cacheCopy));
  return response;
}


const ENQUIRY_TYPES = new Set(["Book a trial session", "Join the club / programme", "Membership information", "Coaching and fees", "General enquiry"]);
function cleanText(value, max) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
async function readLimitedBody(request, maxBytes) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch {}
        return null;
      }
      chunks.push(value);
    }
  } catch {
    try { await reader.cancel(); } catch {}
    throw new Error("Unable to read request body.");
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
async function handleClubEnquiry(request, env, cors) {
  if (!hasRequestOrigin(request)) return json({ error: "A trusted website origin is required." }, 403, cors);
  if (!env.DB) return json({ error: "Enquiry service is not configured yet." }, 503, cors);
  const declaredLength = request.headers.get("Content-Length");
  if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 12000)) return json({ error: "Request is too large." }, 413, cors);
  if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
  let raw;
  try { raw = await readLimitedBody(request, 12000); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
  if (raw === null) return json({ error: "Request is too large." }, 413, cors);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "A JSON object is required." }, 400, cors);
  if (cleanText(body.website, 200)) return json({ accepted: true, reference: "received" }, 202, cors);
  const clubName = cleanText(body.clubName, 140);
  const participantName = cleanText(body.participantName, 100);
  const email = cleanText(body.email, 150).toLowerCase();
  const enquiryType = cleanText(body.enquiryType, 60);
  const ageGroup = cleanText(body.ageGroup, 40);
  const message = cleanText(body.message, 1200);
  if (!clubName || !participantName || !email || !ENQUIRY_TYPES.has(enquiryType)) return json({ error: "Organisation, participant name, valid email and enquiry type are required." }, 400, cors);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400, cors);
  if (participantName.length < 2) return json({ error: "Participant name is too short." }, 400, cors);
  if (ageGroup && !["Junior", "Youth", "Adult", "Masters / senior"].includes(ageGroup)) return json({ error: "Invalid age group." }, 400, cors);
  const reference = crypto.randomUUID();
  try {
    await env.DB.prepare("INSERT INTO club_enquiries (reference, club_name, participant_name, email, enquiry_type, age_group, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)")
      .bind(reference, clubName, participantName, email, enquiryType, ageGroup, message, new Date().toISOString()).run();
  } catch { return json({ error: "The enquiry could not be saved. Please try again later." }, 503, cors); }
  return json({ accepted: true, reference }, 201, cors);
}


const ADMIN_STATUSES = new Set(["new", "contacted", "closed"]);
function isValidEnquiryReference(reference) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reference || "");
}
function isExactAdminEnquiryRoute(pathname, reference) {
  return pathname === "/api/admin/club-enquiries/" + reference;
}
function isExactAdminEnquiriesListRoute(pathname) {
  return pathname === "/api/admin/club-enquiries";
}
function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(padded), char => char.charCodeAt(0));
}
async function verifyAdmin(request, env) {
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion") || "";
  const parts = assertion.split(".");
  if (parts.length !== 3 || !env.CF_ACCESS_TEAM_DOMAIN || !env.CF_ACCESS_AUD || !env.ADMIN_EMAILS) return null;
  try {
    const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
    const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));
    const issuer = env.CF_ACCESS_TEAM_DOMAIN.replace(/\/+$/, "");
    if (header.alg !== "RS256" || !header.kid || claims.iss !== issuer) return null;
    if (!Array.isArray(claims.aud) || !claims.aud.includes(env.CF_ACCESS_AUD)) return null;
    if (!Number.isFinite(claims.exp) || claims.exp <= Math.floor(Date.now() / 1000)) return null;
    if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > Math.floor(Date.now() / 1000))) return null;
    const allowedEmails = env.ADMIN_EMAILS.split(",").map(v => v.trim().toLowerCase()).filter(Boolean);
    if (!claims.email || !allowedEmails.includes(String(claims.email).toLowerCase())) return null;
    const certResponse = await fetch(issuer + "/cdn-cgi/access/certs", { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!certResponse.ok) return null;
    const certs = await certResponse.json();
    const jwk = (certs.keys || []).find(key => key.kid === header.kid);
    if (!jwk) return null;
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, decodeBase64Url(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
    return valid ? claims.email : null;
  } catch { return null; }
}
async function handleAdminEnquiries(request, env, cors, url) {
  // Reject browser write requests without an Origin before JWT verification
  // triggers a remote Cloudflare Access certificate lookup.
  if (missingAdminWriteOrigin(request)) {
    return json({ error: "A trusted website origin is required." }, 403, cors);
  }
  if (request.method === "GET" && !isExactAdminEnquiriesListRoute(url.pathname)) {
    return json({ error: "Route not found." }, 404, cors);
  }
  if (!env.DB) return json({ error: "Enquiry database is not configured." }, 503, cors);
  const adminEmail = await verifyAdmin(request, env);
  if (!adminEmail) return json({ error: "Administrator authentication required." }, 401, cors);
  if (request.method === "GET") {
    const status = url.searchParams.get("status") || "all";
    const limitValue = url.searchParams.get("limit");
    const requestedLimit = limitValue === null ? 50 : Number(limitValue);
    if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100) return json({ error: "Limit must be an integer from 1 to 100." }, 400, cors);
    const limit = requestedLimit;
    if (status !== "all" && !ADMIN_STATUSES.has(status)) return json({ error: "Invalid status filter." }, 400, cors);
    try {
      const query = status === "all"
        ? env.DB.prepare("SELECT reference, club_name, participant_name, email, enquiry_type, age_group, message, status, created_at FROM club_enquiries ORDER BY created_at DESC LIMIT ?").bind(limit)
        : env.DB.prepare("SELECT reference, club_name, participant_name, email, enquiry_type, age_group, message, status, created_at FROM club_enquiries WHERE status = ? ORDER BY created_at DESC LIMIT ?").bind(status, limit);
      const result = await query.all();
      return json({ enquiries: result.results || [], count: (result.results || []).length }, 200, cors);
    } catch { return json({ error: "Unable to load enquiries." }, 503, cors); }
  }
  if (request.method === "PATCH") {
    const reference = url.pathname.split("/").pop() || "";
    if (!isExactAdminEnquiryRoute(url.pathname, reference)) return json({ error: "Invalid enquiry route." }, 404, cors);
    if (!isValidEnquiryReference(reference)) return json({ error: "Invalid enquiry reference." }, 400, cors);
    const declaredLength = request.headers.get("Content-Length");
    if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 2048)) return json({ error: "Request is too large." }, 413, cors);
    if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
    let raw;
    try { raw = await readLimitedBody(request, 2048); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
    if (raw === null) return json({ error: "Request is too large." }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
    if (!body || typeof body !== "object" || Array.isArray(body) || !ADMIN_STATUSES.has(body.status)) return json({ error: "Status must be new, contacted or closed." }, 400, cors);
    try {
      const result = await env.DB.prepare("UPDATE club_enquiries SET status = ? WHERE reference = ?").bind(body.status, reference).run();
      if (!result.meta || result.meta.changes === 0) return json({ error: "Enquiry not found." }, 404, cors);
      return json({ updated: true, reference, status: body.status }, 200, cors);
    } catch { return json({ error: "Unable to update enquiry." }, 503, cors); }
  }
  return json({ error: "Method not allowed." }, 405, cors);
}

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request, env);
    if (cors === null) return json({ error: "Origin not allowed." }, 403);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        ...cors, "Access-Control-Max-Age": "600",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer"
      }});
    }
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/api/clubs/enquiries") return handleClubEnquiry(request, env, cors || {});
    if (url.pathname === "/api/admin/club-enquiries" || url.pathname.startsWith("/api/admin/club-enquiries/")) {
      if (request.method !== "GET" && request.method !== "PATCH") return json({ error: "Method not allowed." }, 405, cors || {});
      return handleAdminEnquiries(request, env, cors || {}, url);
    }
    if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, cors || {});
    if (url.pathname === "/api/health") {
      return json({ service: "sports-one-api", status: "ok", providerConfigured: Boolean(env.API_FOOTBALL_KEY), enquiriesConfigured: Boolean(env.DB) }, 200, cors || {});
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
        if (timezone.length > 64 || !/^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+.-]+)*$/.test(timezone)) {
          return json({ error: "Invalid timezone." }, 400, cors || {});
        }
        upstreamUrl.searchParams.set("timezone", timezone);
      }
      ttl = 120;
    } else if (url.pathname === "/api/football/fixture") {
      const id = url.searchParams.get("id");
      if (!/^\d{1,12}$/.test(id || "")) return json({ error: "A numeric fixture id is required." }, 400, cors || {});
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
