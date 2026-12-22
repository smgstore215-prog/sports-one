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
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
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


const PLATFORM_SKILL_LEVELS = new Set(["beginner", "intermediate", "advanced", "professional", "recreational"]);
function decodeJwtPart(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(padded), char => char.charCodeAt(0));
}
async function verifyPlatformIdentity(request, env) {
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion") || "";
  const parts = assertion.split(".");
  if (parts.length !== 3 || !env.AUTH_ACCESS_TEAM_DOMAIN || !env.AUTH_ACCESS_AUD) return null;
  try {
    const header = JSON.parse(new TextDecoder().decode(decodeJwtPart(parts[0])));
    const claims = JSON.parse(new TextDecoder().decode(decodeJwtPart(parts[1])));
    const issuer = env.AUTH_ACCESS_TEAM_DOMAIN.replace(/\/+$/, "");
    const now = Math.floor(Date.now() / 1000);
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (header.alg !== "RS256" || !header.kid || claims.iss !== issuer) return null;
    if (!audiences.includes(env.AUTH_ACCESS_AUD) || !claims.sub || !claims.email) return null;
    if (!Number.isFinite(claims.exp) || claims.exp <= now) return null;
    if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now)) return null;
    const certResponse = await fetch(issuer + "/cdn-cgi/access/certs", { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!certResponse.ok) return null;
    const certs = await certResponse.json();
    const jwk = (certs.keys || []).find(key => key.kid === header.kid);
    if (!jwk) return null;
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, decodeJwtPart(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
    if (!valid) return null;
    const email = cleanText(String(claims.email), 150).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    return { issuer, subject: String(claims.sub).slice(0, 255), email, displayName: cleanText(String(claims.name || email.split("@")[0]), 100) || email, groups: Array.isArray(claims.groups) ? claims.groups.filter(value => typeof value === "string").slice(0, 100) : [] };
  } catch { return null; }
}
async function resolvePlatformUser(identity, env) {
  const existing = await env.DB.prepare("SELECT id, display_name, preferred_language, account_status FROM platform_users WHERE identity_issuer = ? AND identity_subject = ?")
    .bind(identity.issuer, identity.subject).first();
  if (existing) {
    if (existing.account_status !== "active") return null;
    await env.DB.prepare("UPDATE platform_users SET email_normalized = ?, updated_at = ? WHERE id = ?")
      .bind(identity.email, new Date().toISOString(), existing.id).run();
    return existing;
  }
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try {
    await env.DB.prepare("INSERT INTO platform_users (id, identity_issuer, identity_subject, email_normalized, display_name, preferred_language, account_status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'en', 'active', ?, ?)")
      .bind(id, identity.issuer, identity.subject, identity.email, identity.displayName, now, now).run();
  } catch {
    // A concurrent first login may have created this identity already.
  }
  const created = await env.DB.prepare("SELECT id, display_name, preferred_language, account_status FROM platform_users WHERE identity_issuer = ? AND identity_subject = ?")
    .bind(identity.issuer, identity.subject).first();
  return created && created.account_status === "active" ? created : null;
}

async function handleRoleReviewApi(request, env, cors, url) {
  if (!env.DB) return json({ error: "Role review service is not configured." }, 503, cors);
  const identity = await verifyPlatformIdentity(request, env);
  if (!identity) return json({ error: "A valid signed-in account is required." }, 401, cors);
  const reviewerGroup = cleanText(env.AUTH_ACCESS_ROLE_REVIEW_GROUP_ID || "", 128);
  const grantGroup = cleanText(env.AUTH_ACCESS_ROLE_GRANT_GROUP_ID || "", 128);
  const platformReviewer = Boolean(reviewerGroup && identity.groups.includes(reviewerGroup));
  const platformCanGrant = Boolean(platformReviewer && grantGroup && identity.groups.includes(grantGroup));
  let reviewer;
  try { reviewer = await resolvePlatformUser(identity, env); }
  catch { return json({ error: "Unable to load reviewer account." }, 503, cors); }
  if (!reviewer) return json({ error: "Reviewer account is unavailable." }, 403, cors);

  const delegationMatch = url.pathname.match(/^\/api\/admin\/organizations\/([A-Za-z0-9_-]{2,80})\/role-reviewers$/);
  if (delegationMatch && request.method === "POST") {
    const organizationId = delegationMatch[1];
    if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
    const declaredLength = request.headers.get("Content-Length");
    if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 4096)) return json({ error: "Request is too large." }, 413, cors);
    let raw;
    try { raw = await readLimitedBody(request, 4096); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
    if (raw === null) return json({ error: "Request is too large." }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        typeof body.reviewerUserId !== "string" || !body.reviewerUserId.trim() || body.reviewerUserId.length > 128 ||
        body.reviewerUserId === reviewer.id ||
        typeof body.canReview !== "boolean" || typeof body.canGrant !== "boolean" || typeof body.canRevoke !== "boolean" ||
        body.canGrant && !body.canReview || body.canRevoke && !body.canReview ||
        (body.active !== undefined && typeof body.active !== "boolean") ||
        (body.expiresAt !== undefined && body.expiresAt !== null && (typeof body.expiresAt !== "string" || !Number.isFinite(Date.parse(body.expiresAt))))) {
      return json({ error: "Provide a different reviewerUserId, boolean review/grant/revoke capabilities and an optional valid expiry." }, 400, cors);
    }
    const active = body.active !== false;
    if (active && !body.canReview) return json({ error: "An active delegation must include review permission." }, 400, cors);
    const expiresAt = body.expiresAt ? new Date(body.expiresAt).toISOString() : null;
    const now = new Date().toISOString();
    if (expiresAt && expiresAt <= now) return json({ error: "Delegation expiry must be in the future." }, 400, cors);
    try {
      const owner = await env.DB.prepare("SELECT 1 AS allowed FROM organization_memberships membership JOIN organizations organization ON organization.id = membership.organization_id WHERE membership.organization_id = ? AND membership.user_id = ? AND membership.membership_status = 'active' AND membership.membership_role IN ('owner','admin') AND (? = 0 OR organization.status = 'verified') LIMIT 1")
        .bind(organizationId, reviewer.id, active ? 1 : 0).first();
      if (!owner) return json({ error: "Only an active organization owner or admin can manage reviewer delegations." }, 403, cors);
      const target = await env.DB.prepare("SELECT 1 AS active FROM platform_users WHERE id = ? AND account_status = 'active' LIMIT 1").bind(body.reviewerUserId).first();
      if (active && !target) return json({ error: "The delegated reviewer account is unavailable." }, 404, cors);
      const results = await env.DB.batch([
        env.DB.prepare("INSERT INTO organization_role_reviewer_delegations (id, organization_id, reviewer_user_id, delegated_by_user_id, can_review, can_grant, can_revoke, created_at, expires_at, revoked_at) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM organization_memberships membership JOIN organizations organization ON organization.id = membership.organization_id WHERE membership.organization_id = ? AND membership.user_id = ? AND membership.membership_status = 'active' AND membership.membership_role IN ('owner','admin') AND (? = 0 OR organization.status = 'verified')) AND (? = 0 OR EXISTS (SELECT 1 FROM platform_users WHERE id = ? AND account_status = 'active')) ON CONFLICT(organization_id, reviewer_user_id) DO UPDATE SET delegated_by_user_id=excluded.delegated_by_user_id, can_review=excluded.can_review, can_grant=excluded.can_grant, can_revoke=excluded.can_revoke, created_at=excluded.created_at, expires_at=excluded.expires_at, revoked_at=excluded.revoked_at")
          .bind(crypto.randomUUID(), organizationId, body.reviewerUserId, reviewer.id, active ? 1 : 0, active && body.canGrant ? 1 : 0, active && body.canRevoke ? 1 : 0, now, active ? expiresAt : null, active ? null : now, organizationId, reviewer.id, active ? 1 : 0, active ? 1 : 0, body.reviewerUserId),
        env.DB.prepare("INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) SELECT ?, ?, ?, 'organization_role_reviewer_delegation', ?, 'success', ?, ? WHERE EXISTS (SELECT 1 FROM organization_role_reviewer_delegations WHERE organization_id = ? AND reviewer_user_id = ? AND delegated_by_user_id = ? AND created_at = ?)")
          .bind(crypto.randomUUID(), reviewer.id, active ? "organization.role_reviewer.delegated" : "organization.role_reviewer.revoked", organizationId, now, JSON.stringify({ reviewerUserId: body.reviewerUserId, canReview: active && body.canReview, canGrant: active && body.canGrant, canRevoke: active && body.canRevoke, expiresAt: active ? expiresAt : null }), organizationId, body.reviewerUserId, reviewer.id, now)
      ]);
      if (!results[0]?.meta || results[0].meta.changes === 0) return json({ error: "Delegation was not saved; verify the owner/admin membership and target account status." }, 403, cors);
      return json({ saved: true, active, organizationId, reviewerUserId: body.reviewerUserId }, 200, cors);
    } catch { return json({ error: "Unable to save organization reviewer delegation. Confirm migration 0004." }, 503, cors); }
  }

  if (url.pathname === "/api/admin/role-assignments/revoke" && request.method === "POST") {
    const revokeGroup = cleanText(env.AUTH_ACCESS_ROLE_REVOKE_GROUP_ID || "", 128);
    const platformCanRevoke = Boolean(platformReviewer && revokeGroup && identity.groups.includes(revokeGroup));
    if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
    const declaredLength = request.headers.get("Content-Length");
    if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 4096)) return json({ error: "Request is too large." }, 413, cors);
    let raw;
    try { raw = await readLimitedBody(request, 4096); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
    if (raw === null) return json({ error: "Request is too large." }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        typeof body.targetUserId !== "string" || !body.targetUserId.trim() || body.targetUserId.length > 128 ||
        typeof body.roleKey !== "string" || !/^[a-z][a-z0-9_]{1,79}$/.test(body.roleKey) ||
        !["global", "organization", "resource"].includes(body.scopeType) ||
        (body.scopeType === "global" ? body.scopeId !== "" : typeof body.scopeId !== "string" || !body.scopeId.trim() || body.scopeId.length > 180) ||
        (body.reason !== undefined && typeof body.reason !== "string")) {
      return json({ error: "Provide targetUserId, roleKey, exact scopeType/scopeId and an optional text reason." }, 400, cors);
    }
    if (body.targetUserId === reviewer.id) return json({ error: "Reviewers cannot revoke their own assignments through this endpoint." }, 403, cors);
    if (["platform_admin", "super_admin"].includes(body.roleKey)) return json({ error: "Privileged platform roles require the separate break-glass process." }, 403, cors);
    const reason = cleanText(body.reason || "", 1000);
    const now = new Date().toISOString();
    try {
      const results = await env.DB.batch([
        env.DB.prepare("UPDATE role_assignment_scopes SET revoked_at = ? WHERE user_id = ? AND scope_type = ? AND scope_id = ? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?) AND role_id = (SELECT id FROM platform_roles WHERE role_key = ?) AND EXISTS (SELECT 1 FROM user_role_assignments assignment JOIN platform_users target ON target.id = assignment.user_id WHERE assignment.user_id = role_assignment_scopes.user_id AND assignment.role_id = role_assignment_scopes.role_id AND target.account_status = 'active') AND (? = 1 OR (scope_type = 'organization' AND EXISTS (SELECT 1 FROM organization_role_reviewer_delegations delegation JOIN organizations delegated_org ON delegated_org.id = delegation.organization_id AND delegated_org.status = 'verified' WHERE delegation.organization_id = role_assignment_scopes.scope_id AND delegation.reviewer_user_id = ? AND delegation.can_revoke = 1 AND delegation.revoked_at IS NULL AND (delegation.expires_at IS NULL OR delegation.expires_at > ?) AND EXISTS (SELECT 1 FROM organization_memberships delegator_membership WHERE delegator_membership.organization_id = delegation.organization_id AND delegator_membership.user_id = delegation.delegated_by_user_id AND delegator_membership.membership_status = 'active' AND delegator_membership.membership_role IN ('owner','admin')))))")
          .bind(now, body.targetUserId, body.scopeType, body.scopeId, now, body.roleKey, platformCanRevoke ? 1 : 0, reviewer.id, now),
        env.DB.prepare("INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) SELECT ?, ?, 'role.assignment.revoked', 'user_role_assignment', ?, 'success', ?, ? WHERE EXISTS (SELECT 1 FROM role_assignment_scopes scope JOIN platform_roles role ON role.id = scope.role_id WHERE scope.user_id = ? AND role.role_key = ? AND scope.scope_type = ? AND scope.scope_id = ? AND scope.revoked_at = ?)")
          .bind(crypto.randomUUID(), reviewer.id, body.targetUserId, now, JSON.stringify({ roleKey: body.roleKey, scopeType: body.scopeType, scopeId: body.scopeId, reason }), body.targetUserId, body.roleKey, body.scopeType, body.scopeId, now)
      ]);
      if (!results[0]?.meta || results[0].meta.changes === 0) return json({ error: "No matching active role scope was found." }, 409, cors);
      return json({ revoked: true, targetUserId: body.targetUserId, roleKey: body.roleKey, scopeType: body.scopeType, scopeId: body.scopeId }, 200, cors);
    } catch { return json({ error: "Unable to revoke this role scope." }, 503, cors); }
  }

  if (url.pathname === "/api/admin/role-requests" && request.method === "GET") {
    const status = url.searchParams.get("status") || "pending";
    if (!["pending", "approved", "rejected"].includes(status)) return json({ error: "Invalid queue status." }, 400, cors);
    try {
      const result = await env.DB.prepare("SELECT request.id, request.user_id, applicant.display_name AS applicant_name, role.role_key, role.display_name AS role_name, request.requested_scope, request.organization_id, organization.name AS organization_name, request.evidence_reference, request.applicant_note, request.status, request.created_at FROM role_requests request JOIN platform_users applicant ON applicant.id = request.user_id JOIN platform_roles role ON role.id = request.role_id LEFT JOIN organizations organization ON organization.id = request.organization_id WHERE request.status = ? AND (? = 1 OR (request.requested_scope = 'organization' AND EXISTS (SELECT 1 FROM organization_role_reviewer_delegations delegation JOIN organizations delegated_org ON delegated_org.id = delegation.organization_id AND delegated_org.status = 'verified' WHERE delegation.organization_id = request.organization_id AND delegation.reviewer_user_id = ? AND delegation.can_review = 1 AND delegation.revoked_at IS NULL AND (delegation.expires_at IS NULL OR delegation.expires_at > ?) AND EXISTS (SELECT 1 FROM organization_memberships delegator_membership WHERE delegator_membership.organization_id = delegation.organization_id AND delegator_membership.user_id = delegation.delegated_by_user_id AND delegator_membership.membership_status = 'active' AND delegator_membership.membership_role IN ('owner','admin'))))) ORDER BY request.created_at ASC LIMIT 100")
        .bind(status, platformReviewer ? 1 : 0, reviewer.id, new Date().toISOString()).all();
      return json({ requests: result.results || [] }, 200, cors);
    } catch { return json({ error: "Unable to load the role review queue. Confirm migration 0003." }, 503, cors); }
  }

  const match = url.pathname.match(/^\/api\/admin\/role-requests\/([0-9a-f-]{36})\/review$/i);
  if (!match || request.method !== "POST") return json({ error: "Route not found." }, 404, cors);
  const requestId = match[1];
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) return json({ error: "Invalid role request ID." }, 400, cors);
  if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
  const declaredLength = request.headers.get("Content-Length");
  if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 4096)) return json({ error: "Request is too large." }, 413, cors);
  let raw;
  try { raw = await readLimitedBody(request, 4096); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
  if (raw === null) return json({ error: "Request is too large." }, 413, cors);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
  if (!body || typeof body !== "object" || Array.isArray(body) || !["approved", "rejected"].includes(body.decision) ||
      (body.reviewerNote !== undefined && typeof body.reviewerNote !== "string")) {
    return json({ error: "Decision must be approved or rejected; reviewerNote must be text." }, 400, cors);
  }
  const reviewerNote = cleanText(body.reviewerNote || "", 2000);
  const now = new Date().toISOString();
  try {
    const statements = [
      env.DB.prepare("UPDATE role_requests SET status = ?, reviewed_by = ?, reviewed_at = ?, reviewer_note = ?, updated_at = ? WHERE id = ? AND status = 'pending' AND EXISTS (SELECT 1 FROM platform_users applicant WHERE applicant.id = role_requests.user_id AND applicant.account_status = 'active') AND (role_requests.requested_scope = 'global' OR EXISTS (SELECT 1 FROM organization_memberships membership WHERE membership.user_id = role_requests.user_id AND membership.organization_id = role_requests.organization_id AND membership.membership_status = 'active')) AND role_requests.user_id <> ? AND (? = 'rejected' OR role_requests.requested_scope = 'global' OR EXISTS (SELECT 1 FROM organizations approval_org WHERE approval_org.id = role_requests.organization_id AND approval_org.status = 'verified')) AND (? = 1 OR (role_requests.requested_scope = 'organization' AND EXISTS (SELECT 1 FROM organization_role_reviewer_delegations delegation JOIN organizations delegated_org ON delegated_org.id = delegation.organization_id AND delegated_org.status = 'verified' WHERE delegation.organization_id = role_requests.organization_id AND delegation.reviewer_user_id = ? AND delegation.can_review = 1 AND (? = 'rejected' OR delegation.can_grant = 1) AND delegation.revoked_at IS NULL AND (delegation.expires_at IS NULL OR delegation.expires_at > ?) AND EXISTS (SELECT 1 FROM organization_memberships delegator_membership WHERE delegator_membership.organization_id = delegation.organization_id AND delegator_membership.user_id = delegation.delegated_by_user_id AND delegator_membership.membership_status = 'active' AND delegator_membership.membership_role IN ('owner','admin'))))) AND (? = 'rejected' OR (NOT EXISTS (SELECT 1 FROM platform_roles protected_role WHERE protected_role.id = role_requests.role_id AND protected_role.role_key IN ('platform_admin','super_admin')) AND NOT EXISTS (SELECT 1 FROM role_assignment_scopes active_scope WHERE active_scope.user_id = role_requests.user_id AND active_scope.role_id = role_requests.role_id AND active_scope.scope_type = CASE role_requests.requested_scope WHEN 'global' THEN 'global' ELSE 'organization' END AND active_scope.scope_id = CASE role_requests.requested_scope WHEN 'global' THEN '' ELSE role_requests.organization_id END AND active_scope.revoked_at IS NULL AND (active_scope.expires_at IS NULL OR active_scope.expires_at > ?))))")
        .bind(body.decision, reviewer.id, now, reviewerNote, now, requestId, reviewer.id, body.decision, (body.decision === "approved" ? platformCanGrant : platformReviewer) ? 1 : 0, reviewer.id, body.decision, now, body.decision, now)
    ];
    if (body.decision === "approved") {
      statements.push(
        env.DB.prepare("INSERT OR IGNORE INTO user_role_assignments (user_id, role_id, granted_by, granted_at) SELECT request.user_id, request.role_id, ?, ? FROM role_requests request WHERE request.id = ? AND request.status = 'approved' AND request.reviewed_by = ? AND request.reviewed_at = ? AND NOT EXISTS (SELECT 1 FROM platform_roles protected_role WHERE protected_role.id = request.role_id AND protected_role.role_key IN ('platform_admin','super_admin')) AND (request.requested_scope = 'global' OR EXISTS (SELECT 1 FROM organizations approval_org WHERE approval_org.id = request.organization_id AND approval_org.status = 'verified'))")
          .bind(reviewer.id, now, requestId, reviewer.id, now),
        env.DB.prepare("INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, expires_at, revoked_at) SELECT request.user_id, request.role_id, CASE request.requested_scope WHEN 'global' THEN 'global' ELSE 'organization' END, CASE request.requested_scope WHEN 'global' THEN '' ELSE request.organization_id END, ?, NULL, NULL FROM role_requests request JOIN user_role_assignments assignment ON assignment.user_id = request.user_id AND assignment.role_id = request.role_id WHERE request.id = ? AND request.status = 'approved' AND request.reviewed_by = ? AND request.reviewed_at = ? ON CONFLICT(user_id, role_id, scope_type, scope_id) DO UPDATE SET granted_at = excluded.granted_at, expires_at = NULL, revoked_at = NULL")
          .bind(now, requestId, reviewer.id, now)
      );
    }
    statements.push(
      env.DB.prepare("INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) SELECT ?, ?, ?, 'role_request', ?, 'success', ?, ? WHERE EXISTS (SELECT 1 FROM role_requests WHERE id = ? AND status = ? AND reviewed_by = ? AND reviewed_at = ?)")
        .bind(crypto.randomUUID(), reviewer.id, body.decision === "approved" ? "role.request.approved" : "role.request.rejected", requestId, now, JSON.stringify({ decision: body.decision }), requestId, body.decision, reviewer.id, now)
    );
    const results = await env.DB.batch(statements);
    if (!results[0]?.meta || results[0].meta.changes === 0) {
      return json({ error: "Request is no longer pending or no longer eligible for this decision." }, 409, cors);
    }
    return json({ reviewed: true, requestId, status: body.decision, roleGranted: body.decision === "approved" }, 200, cors);
  } catch { return json({ error: "Unable to complete the role review transaction." }, 503, cors); }
}

async function handlePlatformApi(request, env, cors, url) {
  if (!env.DB) return json({ error: "Account service is not configured. Apply the platform D1 migration first." }, 503, cors);
  const identity = await verifyPlatformIdentity(request, env);
  if (!identity) return json({ error: "A valid signed-in SPORTS ONE account is required." }, 401, cors);
  let user;
  try { user = await resolvePlatformUser(identity, env); }
  catch { return json({ error: "Unable to load the account profile." }, 503, cors); }
  if (!user) return json({ error: "This account is unavailable. Contact support." }, 403, cors);
  if (request.method === "GET" && url.pathname === "/api/v1/me") {
    const roles = await env.DB.prepare("SELECT DISTINCT role.role_key, role.display_name FROM user_role_assignments assignment JOIN platform_roles role ON role.id = assignment.role_id JOIN role_assignment_scopes scope ON scope.user_id = assignment.user_id AND scope.role_id = assignment.role_id WHERE assignment.user_id = ? AND scope.revoked_at IS NULL AND (scope.expires_at IS NULL OR scope.expires_at > ?)")
      .bind(user.id, new Date().toISOString()).all();
    return json({ user: { id: user.id, displayName: user.display_name, preferredLanguage: user.preferred_language }, roles: roles.results || [] }, 200, cors);
  }
  if (url.pathname === "/api/v1/me/preferences" && request.method === "GET") {
    const row = await env.DB.prepare("SELECT primary_field, sports_json, skill_level, goals_json, discover_nearby, updated_at FROM user_preferences WHERE user_id = ?")
      .bind(user.id).first();
    return json({ preferences: row ? {
      primaryField: row.primary_field,
      sports: JSON.parse(row.sports_json),
      skillLevel: row.skill_level,
      goals: JSON.parse(row.goals_json),
      discoverNearby: Boolean(row.discover_nearby),
      preferredLanguage: user.preferred_language,
      updatedAt: row.updated_at
    } : { primaryField: null, sports: [], skillLevel: null, goals: [], discoverNearby: false, preferredLanguage: user.preferred_language, updatedAt: null } }, 200, cors);
  }
  if (url.pathname === "/api/v1/me/preferences" && request.method === "PUT") {
    if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
    const declaredLength = request.headers.get("Content-Length");
    if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 8192)) return json({ error: "Request is too large." }, 413, cors);
    let raw;
    try { raw = await readLimitedBody(request, 8192); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
    if (raw === null) return json({ error: "Request is too large." }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "A JSON object is required." }, 400, cors);
    const primaryField = body.primaryField === null || body.primaryField === undefined ? null : cleanText(body.primaryField, 80);
    const sports = body.sports === undefined ? [] : body.sports;
    const skillLevel = body.skillLevel === null || body.skillLevel === undefined || body.skillLevel === "" ? null : body.skillLevel;
    const goals = body.goals === undefined ? [] : body.goals;
    const language = body.preferredLanguage === undefined ? user.preferred_language : body.preferredLanguage;
    const discoverNearby = body.discoverNearby === undefined ? false : body.discoverNearby;
    if ((body.primaryField != null && (!primaryField || primaryField.length < 2)) ||
        !Array.isArray(sports) || sports.length > 40 || sports.some(value => typeof value !== "string" || !value.trim() || value.length > 50) ||
        new Set(sports.map(value => value.trim().toLowerCase())).size !== sports.length ||
        (skillLevel !== null && !PLATFORM_SKILL_LEVELS.has(skillLevel)) ||
        !Array.isArray(goals) || goals.length > 12 || goals.some(value => typeof value !== "string" || !value.trim() || value.length > 80) ||
        typeof language !== "string" || !/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(language) ||
        typeof discoverNearby !== "boolean") {
      return json({ error: "One or more preference fields are invalid." }, 400, cors);
    }
    const now = new Date().toISOString();
    try {
      await env.DB.batch([
        env.DB.prepare("INSERT INTO user_preferences (user_id, primary_field, sports_json, skill_level, goals_json, discover_nearby, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET primary_field=excluded.primary_field, sports_json=excluded.sports_json, skill_level=excluded.skill_level, goals_json=excluded.goals_json, discover_nearby=excluded.discover_nearby, updated_at=excluded.updated_at")
          .bind(user.id, primaryField, JSON.stringify(sports.map(value => value.trim())), skillLevel, JSON.stringify(goals.map(value => value.trim())), discoverNearby ? 1 : 0, now),
        env.DB.prepare("UPDATE platform_users SET preferred_language = ?, updated_at = ? WHERE id = ?").bind(language, now, user.id),
        env.DB.prepare("INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) VALUES (?, ?, 'preferences.updated', 'user', ?, 'success', ?, '{}')")
          .bind(crypto.randomUUID(), user.id, user.id, now)
      ]);
      return json({ saved: true, preferences: { primaryField, sports: sports.map(value => value.trim()), skillLevel, goals: goals.map(value => value.trim()), discoverNearby, preferredLanguage: language, updatedAt: now } }, 200, cors);
    } catch { return json({ error: "Preferences could not be saved. Confirm the platform migration has been applied." }, 503, cors); }
  }
  if (url.pathname === "/api/v1/me/roles" && request.method === "GET") {
    const [roles, memberships] = await Promise.all([
      env.DB.prepare("SELECT DISTINCT role.role_key, role.display_name FROM user_role_assignments assignment JOIN platform_roles role ON role.id = assignment.role_id JOIN role_assignment_scopes scope ON scope.user_id = assignment.user_id AND scope.role_id = assignment.role_id WHERE assignment.user_id = ? AND scope.revoked_at IS NULL AND (scope.expires_at IS NULL OR scope.expires_at > ?)").bind(user.id, new Date().toISOString()).all(),
      env.DB.prepare("SELECT organization.id, organization.name, membership.membership_role FROM organization_memberships membership JOIN organizations organization ON organization.id = membership.organization_id WHERE membership.user_id = ? AND membership.membership_status = 'active'").bind(user.id).all()
    ]);
    return json({ roles: roles.results || [], organizations: memberships.results || [] }, 200, cors);
  }
  if (url.pathname === "/api/v1/me/role-requests" && request.method === "GET") {
    try {
      const result = await env.DB.prepare("SELECT request.id, role.role_key, role.display_name, request.requested_scope, request.organization_id, request.evidence_reference, request.applicant_note, request.status, request.created_at, request.updated_at, request.reviewed_at, request.reviewer_note FROM role_requests request JOIN platform_roles role ON role.id = request.role_id WHERE request.user_id = ? ORDER BY request.created_at DESC LIMIT 100")
        .bind(user.id).all();
      return json({ requests: result.results || [] }, 200, cors);
    } catch { return json({ error: "Unable to load role requests. Confirm migration 0003 has been applied." }, 503, cors); }
  }
  if (url.pathname === "/api/v1/me/role-requests" && request.method === "POST") {
    if (!isJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415, cors);
    const declaredLength = request.headers.get("Content-Length");
    if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > 4096)) return json({ error: "Request is too large." }, 413, cors);
    let raw;
    try { raw = await readLimitedBody(request, 4096); } catch { return json({ error: "A valid UTF-8 request body is required." }, 400, cors); }
    if (raw === null) return json({ error: "Request is too large." }, 413, cors);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "A valid JSON body is required." }, 400, cors); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "A JSON object is required." }, 400, cors);
    const roleKey = cleanText(body.roleKey, 64).toLowerCase();
    const scope = body.scope === undefined ? "global" : body.scope;
    const organizationId = body.organizationId === undefined || body.organizationId === null ? null : cleanText(body.organizationId, 80);
    const evidenceReference = cleanText(body.evidenceReference, 500);
    const applicantNote = cleanText(body.applicantNote, 2000);
    if (!/^[a-z][a-z0-9_]{1,63}$/.test(roleKey) || !["global", "organization"].includes(scope) ||
        (scope === "global" && organizationId !== null) ||
        (scope === "organization" && (!organizationId || organizationId.length < 2)) ||
        (body.evidenceReference !== undefined && typeof body.evidenceReference !== "string") ||
        (body.applicantNote !== undefined && typeof body.applicantNote !== "string")) {
      return json({ error: "Role key, scope or supporting details are invalid." }, 400, cors);
    }
    try {
      const role = await env.DB.prepare("SELECT id FROM platform_roles WHERE role_key = ?").bind(roleKey).first();
      if (!role) return json({ error: "Unknown role." }, 400, cors);
      if (scope === "organization") {
        const membership = await env.DB.prepare("SELECT 1 AS eligible FROM organization_memberships WHERE user_id = ? AND organization_id = ? AND membership_status = 'active' LIMIT 1")
          .bind(user.id, organizationId).first();
        if (!membership) return json({ error: "An active organization membership is required for an organization-scoped request." }, 403, cors);
      }
      const requestedScopeType = scope === "global" ? "global" : "organization";
      const requestedScopeId = scope === "global" ? "" : organizationId;
      const existing = await env.DB.prepare("SELECT 1 AS assigned FROM role_assignment_scopes WHERE user_id = ? AND role_id = ? AND scope_type = ? AND scope_id = ? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?) LIMIT 1")
        .bind(user.id, role.id, requestedScopeType, requestedScopeId, new Date().toISOString()).first();
      if (existing) return json({ error: "This role is already assigned to your account." }, 409, cors);
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      await env.DB.batch([
        env.DB.prepare("INSERT INTO role_requests (id, user_id, role_id, organization_id, requested_scope, evidence_reference, applicant_note, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)")
          .bind(id, user.id, role.id, organizationId, scope, evidenceReference || null, applicantNote, now, now),
        env.DB.prepare("INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) VALUES (?, ?, 'role.requested', 'role_request', ?, 'success', ?, ?)")
          .bind(crypto.randomUUID(), user.id, id, now, JSON.stringify({ roleKey, scope }))
      ]);
      return json({ submitted: true, request: { id, roleKey, scope, organizationId, status: "pending", createdAt: now } }, 201, cors);
    } catch {
      return json({ error: "A pending request may already exist, or the role request service is not configured." }, 409, cors);
    }
  }
  const cancelMatch = url.pathname.match(/^\/api\/v1\/me\/role-requests\/([0-9a-f-]{36})\/cancel$/i);
  if (cancelMatch && request.method === "POST") {
    const requestId = cancelMatch[1];
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) return json({ error: "Invalid role request ID." }, 400, cors);
    const now = new Date().toISOString();
    try {
      const results = await env.DB.batch([
        env.DB.prepare("UPDATE role_requests SET status = 'cancelled', reviewed_at = ?, updated_at = ? WHERE id = ? AND user_id = ? AND status = 'pending'")
          .bind(now, now, requestId, user.id),
        env.DB.prepare("INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) SELECT ?, ?, 'role.request.cancelled', 'role_request', ?, 'success', ?, '{}' WHERE EXISTS (SELECT 1 FROM role_requests WHERE id = ? AND user_id = ? AND status = 'cancelled' AND reviewed_at = ? AND updated_at = ?)")
          .bind(crypto.randomUUID(), user.id, requestId, now, requestId, user.id, now, now)
      ]);
      if (!results[0]?.meta || results[0].meta.changes === 0) return json({ error: "Pending role request not found." }, 404, cors);
      return json({ cancelled: true, requestId, status: "cancelled" }, 200, cors);
    } catch { return json({ error: "Unable to cancel this role request." }, 503, cors); }
  }
  return json({ error: "Route not found." }, 404, cors);
}


const SPORTS_DATA_ENTITY_TYPES = new Set(["sport","discipline","organisation","club","team","person","venue","competition","event","governing_body"]);
const SPORTS_DATA_SOURCE_TYPES = new Set(["government","governing_body","club","competition","commercial_provider","community","internal","other"]);
function isHttpsUrl(value, max = 500) {
  if (typeof value !== "string" || value.length > max) return false;
  try { const parsed = new URL(value); return parsed.protocol === "https:" && Boolean(parsed.hostname); }
  catch { return false; }
}
function validIsoTimestamp(value) {
  if (typeof value !== "string" || value.length > 40) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}
async function readAdminDataBody(request, maxBytes = 8192) {
  if (!isJsonContentType(request)) return { error: json({ error: "Content-Type must be application/json." }, 415) };
  const declaredLength = request.headers.get("Content-Length");
  if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > maxBytes)) return { error: json({ error: "Request is too large." }, 413) };
  let raw;
  try { raw = await readLimitedBody(request, maxBytes); }
  catch { return { error: json({ error: "A valid UTF-8 request body is required." }, 400) }; }
  if (raw === null) return { error: json({ error: "Request is too large." }, 413) };
  let body;
  try { body = JSON.parse(raw); }
  catch { return { error: json({ error: "A valid JSON body is required." }, 400) }; }
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: json({ error: "A JSON object is required." }, 400) };
  return { body };
}
async function handleSportsDataAdmin(request, env, cors, url) {
  if (request.method !== "GET" && !hasRequestOrigin(request)) return json({ error: "A trusted website origin is required." }, 403, cors);
  if (!env.DB) return json({ error: "Sports data service is not configured." }, 503, cors);
  const stewardGroup = cleanText(env.AUTH_ACCESS_DATA_STEWARD_GROUP_ID || "", 128);
  const importGroup = cleanText(env.AUTH_ACCESS_DATA_IMPORT_GROUP_ID || "", 128);
  const rightsReviewGroup = cleanText(env.AUTH_ACCESS_DATA_RIGHTS_REVIEW_GROUP_ID || "", 128);
  const verifyGroup = cleanText(env.AUTH_ACCESS_DATA_VERIFY_GROUP_ID || "", 128);
  const mergeReviewGroup = cleanText(env.AUTH_ACCESS_DATA_MERGE_REVIEW_GROUP_ID || "", 128);
  if (!stewardGroup) return json({ error: "Sports data steward access is not configured." }, 503, cors);
  const identity = await verifyPlatformIdentity(request, env);
  if (!identity) return json({ error: "A valid signed-in account is required." }, 401, cors);
  if (!identity.groups.includes(stewardGroup)) return json({ error: "Sports data steward permission is required." }, 403, cors);
  let actor;
  try { actor = await resolvePlatformUser(identity, env); }
  catch { return json({ error: "Unable to load the steward account." }, 503, cors); }
  if (!actor) return json({ error: "The steward account is unavailable." }, 403, cors);

  if (request.method === "GET" && url.pathname === "/api/admin/sports-data/quality") {
    try {
      const [sources, entities, records, unverified, pendingReviews, stale] = await Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS count FROM sports_data_sources").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM sports_entities").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM sports_source_records").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM sports_source_records WHERE verification_state <> 'verified'").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM sports_entity_merge_reviews WHERE status = 'pending'").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM sports_source_records WHERE verification_state = 'stale'").first()
      ]);
      return json({ quality: {
        sources: Number(sources?.count || 0),
        entities: Number(entities?.count || 0),
        sourceRecords: Number(records?.count || 0),
        unverifiedSourceRecords: Number(unverified?.count || 0),
        pendingDuplicateReviews: Number(pendingReviews?.count || 0),
        staleSourceRecords: Number(stale?.count || 0),
        importPolicy: "approved_source_rights_required",
        discoveryCountry: "AU"
      } }, 200, cors);
    } catch { return json({ error: "Unable to load sports data quality metrics." }, 503, cors); }
  }

  if (request.method === "POST" && url.pathname === "/api/admin/sports-data/sources") {
    const parsed = await readAdminDataBody(request, 4096);
    if (parsed.error) return new Response(parsed.error.body, { status: parsed.error.status, headers: { ...Object.fromEntries(parsed.error.headers), ...cors } });
    const body = parsed.body;
    const sourceName = cleanText(body.sourceName, 180);
    const sourceType = cleanText(body.sourceType, 40);
    const sourceUrl = body.sourceUrl === undefined || body.sourceUrl === null || body.sourceUrl === "" ? null : cleanText(body.sourceUrl, 500);
    const notes = cleanText(body.notes, 2000);
    if (sourceName.length < 2 || !SPORTS_DATA_SOURCE_TYPES.has(sourceType) ||
        (sourceUrl !== null && !isHttpsUrl(sourceUrl)) ||
        (body.rightsStatus !== undefined && body.rightsStatus !== "unknown" && body.rightsStatus !== "review_pending")) {
      return json({ error: "Provide a source name, supported source type and optional HTTPS URL. Rights status cannot be self-approved." }, 400, cors);
    }
    const sourceId = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      const duplicate = await env.DB.prepare("SELECT source_id FROM sports_data_sources WHERE lower(source_name) = lower(?) AND ifnull(source_url,'') = ifnull(?, '') LIMIT 1")
        .bind(sourceName, sourceUrl).first();
      if (duplicate) return json({ error: "This source is already registered." }, 409, cors);
      const results = await env.DB.batch([
        env.DB.prepare("INSERT INTO sports_data_sources (source_id,source_name,source_type,source_url,rights_status,notes,created_at,updated_at) VALUES (?,?,?,?, 'review_pending',?,?,?)")
          .bind(sourceId, sourceName, sourceType, sourceUrl, notes, now, now),
        env.DB.prepare("INSERT INTO security_audit_events (id,actor_user_id,action,target_type,target_id,outcome,occurred_at,metadata_json) VALUES (?,?, 'sports_data.source_registered','sports_data_source',?,'success',?,?)")
          .bind(crypto.randomUUID(), actor.id, sourceId, now, JSON.stringify({ sourceType, rightsStatus: "review_pending" }))
      ]);
      if (!results?.[0]?.meta || results[0].meta.changes !== 1) return json({ error: "Source registration could not be confirmed." }, 503, cors);
      return json({ registered: true, source: { sourceId, sourceName, sourceType, sourceUrl, rightsStatus: "review_pending", createdAt: now } }, 201, cors);
    } catch { return json({ error: "Unable to register source. It may already exist." }, 409, cors); }
  }

  if (request.method === "POST" && url.pathname === "/api/admin/sports-data/entities") {
    if (!importGroup || !identity.groups.includes(importGroup)) return json({ error: "Separate sports data import permission is required." }, 403, cors);
    const parsed = await readAdminDataBody(request, 8192);
    if (parsed.error) return new Response(parsed.error.body, { status: parsed.error.status, headers: { ...Object.fromEntries(parsed.error.headers), ...cors } });
    const body = parsed.body;
    const entityType = cleanText(body.entityType, 40);
    const canonicalName = cleanText(body.canonicalName, 180);
    const sourceId = cleanText(body.sourceId, 36);
    const externalId = body.externalId === undefined || body.externalId === null || body.externalId === "" ? null : cleanText(body.externalId, 180);
    const sourceUrl = body.sourceUrl === undefined || body.sourceUrl === null || body.sourceUrl === "" ? null : cleanText(body.sourceUrl, 500);
    const observedAt = body.observedAt === undefined || body.observedAt === null || body.observedAt === "" ? null : body.observedAt;
    if (!SPORTS_DATA_ENTITY_TYPES.has(entityType) || canonicalName.length < 1 ||
        body.countryCode !== "AU" || !/^[0-9a-f-]{36}$/i.test(sourceId) ||
        (externalId !== null && (!externalId || externalId.length > 180)) ||
        (sourceUrl !== null && !isHttpsUrl(sourceUrl)) ||
        (observedAt !== null && !validIsoTimestamp(observedAt))) {
      return json({ error: "Provide a supported entity type, name, countryCode AU, registered source ID and valid optional source evidence." }, 400, cors);
    }
    const now = new Date().toISOString();
    const entityId = crypto.randomUUID();
    const sourceRecordId = crypto.randomUUID();
    try {
      const source = await env.DB.prepare("SELECT source_id,rights_status,source_url FROM sports_data_sources WHERE source_id = ?")
        .bind(sourceId).first();
      if (!source) return json({ error: "Registered source not found." }, 404, cors);
      if (source.rights_status !== "approved") return json({ error: "Source reuse rights must be approved before entity import." }, 403, cors);
      const evidenceUrl = sourceUrl || source.source_url || null;
      const results = await env.DB.batch([
        env.DB.prepare("INSERT INTO sports_entities (entity_id,entity_type,canonical_name,country_code,lifecycle_status,created_at,updated_at) VALUES (?,?,?,?, 'provisional',?,?)")
          .bind(entityId, entityType, canonicalName, "AU", now, now),
        env.DB.prepare("INSERT INTO sports_source_records (source_record_id,source_id,entity_id,external_id,source_url,observed_at,verification_state,confidence_score,raw_record_json,ingested_at) VALUES (?,?,?,?,?,?,'source_recorded_unverified',NULL,'{}',?)")
          .bind(sourceRecordId, sourceId, entityId, externalId, evidenceUrl, observedAt, now),
        env.DB.prepare("INSERT INTO security_audit_events (id,actor_user_id,action,target_type,target_id,outcome,occurred_at,metadata_json) VALUES (?,?, 'sports_data.entity_provisioned','sports_entity',?,'success',?,?)")
          .bind(crypto.randomUUID(), actor.id, entityId, now, JSON.stringify({ entityType, countryCode: "AU", sourceId, sourceRecordId }))
      ]);
      if (!results?.[0]?.meta || results.some(result => !result?.meta || result.meta.changes !== 1)) return json({ error: "Entity provisioning could not be confirmed." }, 503, cors);
      return json({ provisioned: true, entity: { entityId, entityType, canonicalName, countryCode: "AU", lifecycleStatus: "provisional" }, sourceRecord: { sourceRecordId, sourceId, verificationState: "source_recorded_unverified", sourceUrl: evidenceUrl } }, 201, cors);
    } catch { return json({ error: "Unable to provision entity. Check source ID and source-specific external ID uniqueness." }, 409, cors); }
  }


  if (request.method === "GET" && url.pathname === "/api/admin/sports-data/verification-queue") {
    if (!verifyGroup || !identity.groups.includes(verifyGroup)) return json({ error: "Sports data verification reviewer permission is required." }, 403, cors);
    const state = url.searchParams.get("state") || "source_recorded_unverified";
    if (!["unreviewed","source_recorded_unverified","stale","conflicted","rejected","verified"].includes(state)) return json({ error: "Unsupported verification state." }, 400, cors);
    try {
      const result = await env.DB.prepare("SELECT record.source_record_id,record.entity_id,record.source_id,record.external_id,record.source_url,record.observed_at,record.checked_at,record.verification_state,record.confidence_score,entity.entity_type,entity.canonical_name,entity.country_code,source.source_name,source.rights_status FROM sports_source_records record JOIN sports_data_sources source ON source.source_id = record.source_id LEFT JOIN sports_entities entity ON entity.entity_id = record.entity_id WHERE record.verification_state = ? ORDER BY record.ingested_at ASC LIMIT 100")
        .bind(state).all();
      return json({ records: result?.results || [], state, countryCode: "AU" }, 200, cors);
    } catch { return json({ error: "Unable to load sports data verification queue." }, 503, cors); }
  }

  const verificationMatch = url.pathname.match(/^\/api\/admin\/sports-data\/source-records\/([0-9a-f-]{36})\/verification$/i);
  if (request.method === "POST" && verificationMatch) {
    if (!verifyGroup || !identity.groups.includes(verifyGroup)) return json({ error: "Sports data verification reviewer permission is required." }, 403, cors);
    const parsed = await readAdminDataBody(request, 8192);
    if (parsed.error) return new Response(parsed.error.body, { status: parsed.error.status, headers: { ...Object.fromEntries(parsed.error.headers), ...cors } });
    const body = parsed.body;
    const decision = cleanText(body.decision, 30);
    const note = cleanText(body.note, 1000);
    const confidence = body.confidenceScore;
    const fieldEvidence = body.fieldEvidence === undefined ? [] : body.fieldEvidence;
    if (!["verified","stale","conflicted","rejected"].includes(decision) || note.length < 3 ||
        (confidence !== undefined && (typeof confidence !== "number" || !Number.isFinite(confidence) || confidence < 0 || confidence > 1)) ||
        (decision === "verified" && (typeof confidence !== "number" || !Array.isArray(fieldEvidence) || fieldEvidence.length < 1 || fieldEvidence.length > 20)) ||
        !Array.isArray(fieldEvidence) || fieldEvidence.length > 20 ||
        fieldEvidence.some(item => !item || typeof item !== "object" || Array.isArray(item) ||
          !/^[a-z][a-z0-9_.-]{0,79}$/.test(item.fieldKey || "") ||
          typeof item.evidenceNote !== "string" || item.evidenceNote.trim().length < 3 || item.evidenceNote.length > 1000)) {
      return json({ error: "Provide a supported decision, review note, valid confidence score and field evidence for verified records." }, 400, cors);
    }
    const sourceRecordId = verificationMatch[1];
    const now = new Date().toISOString();
    try {
      const record = await env.DB.prepare("SELECT record.source_record_id,record.entity_id,record.verification_state,source.rights_status FROM sports_source_records record JOIN sports_data_sources source ON source.source_id = record.source_id WHERE record.source_record_id = ?")
        .bind(sourceRecordId).first();
      if (!record) return json({ error: "Source record not found." }, 404, cors);
      if (record.rights_status !== "approved") return json({ error: "Source reuse rights are not approved; verification is blocked." }, 403, cors);
      if (record.verification_state === "rejected") return json({ error: "Rejected source records cannot be reopened through this endpoint." }, 409, cors);
      if (decision === "verified" && !record.entity_id) return json({ error: "A source record must be linked to a canonical entity before verification." }, 409, cors);
      const statements = [
        env.DB.prepare("UPDATE sports_source_records SET verification_state = ?,checked_at = ?,confidence_score = ? WHERE source_record_id = ? AND verification_state <> 'rejected' AND EXISTS (SELECT 1 FROM sports_data_sources WHERE source_id = sports_source_records.source_id AND rights_status = 'approved')")
          .bind(decision, now, confidence === undefined ? null : confidence, sourceRecordId)
      ];
      for (const item of fieldEvidence) {
        statements.push(env.DB.prepare("INSERT INTO sports_entity_field_evidence (evidence_id,entity_id,field_key,source_record_id,evidence_note,verification_state,confidence_score,checked_at,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(crypto.randomUUID(), record.entity_id, item.fieldKey, sourceRecordId, item.evidenceNote.trim(), decision, confidence === undefined ? null : confidence, now, now));
      }
      statements.push(env.DB.prepare("INSERT INTO security_audit_events (id,actor_user_id,action,target_type,target_id,outcome,occurred_at,metadata_json) SELECT ?,?,?,'sports_source_record',?,'success',?,? WHERE EXISTS (SELECT 1 FROM sports_source_records WHERE source_record_id = ? AND verification_state = ?)")
        .bind(crypto.randomUUID(), actor.id, "sports_data.source_record_" + decision, sourceRecordId, now, JSON.stringify({ note, confidenceScore: confidence ?? null, fieldEvidenceCount: fieldEvidence.length }), sourceRecordId, decision));
      const results = await env.DB.batch(statements);
      if (!results || results.length !== statements.length || results.some(result => !result?.meta || result.meta.changes !== 1)) return json({ error: "Source record review could not be committed. No verification status is being reported." }, 409, cors);
      return json({ reviewed: true, sourceRecordId, verificationState: decision, checkedAt: now, confidenceScore: confidence ?? null, fieldEvidenceCount: fieldEvidence.length }, 200, cors);
    } catch { return json({ error: "Unable to record source verification decision." }, 503, cors); }
  }

  if (request.method === "GET" && url.pathname === "/api/admin/sports-data/merge-reviews") {
    if (!mergeReviewGroup || !identity.groups.includes(mergeReviewGroup)) return json({ error: "Independent entity merge reviewer permission is required." }, 403, cors);
    const status = url.searchParams.get("status") || "pending";
    if (!["pending","approved","rejected","reversed"].includes(status)) return json({ error: "Unsupported merge review status." }, 400, cors);
    try {
      const result = await env.DB.prepare("SELECT review.merge_review_id,review.candidate_entity_id,review.survivor_entity_id,review.status,review.reason,review.evidence_source_record_id,review.created_at,candidate.canonical_name AS candidate_name,survivor.canonical_name AS survivor_name,candidate.entity_type,candidate.country_code FROM sports_entity_merge_reviews review JOIN sports_entities candidate ON candidate.entity_id = review.candidate_entity_id JOIN sports_entities survivor ON survivor.entity_id = review.survivor_entity_id WHERE review.status = ? ORDER BY review.created_at ASC LIMIT 100")
        .bind(status).all();
      return json({ reviews: result?.results || [], status, destructiveMerge: false }, 200, cors);
    } catch { return json({ error: "Unable to load entity merge review queue." }, 503, cors); }
  }

  if (request.method === "POST" && url.pathname === "/api/admin/sports-data/merge-reviews") {
    if (!importGroup || !identity.groups.includes(importGroup)) return json({ error: "Separate sports data import permission is required to submit duplicate candidates." }, 403, cors);
    const parsed = await readAdminDataBody(request, 4096);
    if (parsed.error) return new Response(parsed.error.body, { status: parsed.error.status, headers: { ...Object.fromEntries(parsed.error.headers), ...cors } });
    const body = parsed.body;
    const candidateId = cleanText(body.candidateEntityId, 36);
    const survivorId = cleanText(body.survivorEntityId, 36);
    const reason = cleanText(body.reason, 2000);
    const evidenceId = body.evidenceSourceRecordId ? cleanText(body.evidenceSourceRecordId, 36) : null;
    if (!/^[0-9a-f-]{36}$/i.test(candidateId) || !/^[0-9a-f-]{36}$/i.test(survivorId) || candidateId === survivorId || reason.length < 3 ||
        (evidenceId !== null && !/^[0-9a-f-]{36}$/i.test(evidenceId))) return json({ error: "Provide two distinct entity IDs, a reason and an optional source record ID." }, 400, cors);
    const now = new Date().toISOString();
    const reviewId = crypto.randomUUID();
    try {
      const entities = await env.DB.prepare("SELECT entity_id,entity_type,country_code,lifecycle_status FROM sports_entities WHERE entity_id IN (?,?)")
        .bind(candidateId, survivorId).all();
      if (!entities?.results || entities.results.length !== 2) return json({ error: "Both candidate entities must exist." }, 404, cors);
      if (entities.results.some(entity => entity.country_code !== "AU") || entities.results[0].entity_type !== entities.results[1].entity_type) return json({ error: "Merge candidates must both be Australian entities of the same type." }, 400, cors);
      if (evidenceId) {
        const evidence = await env.DB.prepare("SELECT source_record_id FROM sports_source_records WHERE source_record_id = ? AND entity_id IN (?,?) AND verification_state = 'verified'")
          .bind(evidenceId, candidateId, survivorId).first();
        if (!evidence) return json({ error: "Optional merge evidence must be a verified source record linked to one of the candidates." }, 400, cors);
      }
      const duplicate = await env.DB.prepare("SELECT merge_review_id FROM sports_entity_merge_reviews WHERE status = 'pending' AND candidate_entity_id = ? AND survivor_entity_id = ? LIMIT 1")
        .bind(candidateId, survivorId).first();
      if (duplicate) return json({ error: "A pending review already exists for this candidate and survivor pair." }, 409, cors);
      const results = await env.DB.batch([
        env.DB.prepare("INSERT INTO sports_entity_merge_reviews (merge_review_id,candidate_entity_id,survivor_entity_id,status,reason,evidence_source_record_id,created_at) VALUES (?,?,?,'pending',?,?,?)")
          .bind(reviewId, candidateId, survivorId, reason, evidenceId, now),
        env.DB.prepare("INSERT INTO security_audit_events (id,actor_user_id,action,target_type,target_id,outcome,occurred_at,metadata_json) VALUES (?,?,'sports_data.merge_review_created','sports_merge_review',?,'success',?,?)")
          .bind(crypto.randomUUID(), actor.id, reviewId, now, JSON.stringify({ candidateEntityId: candidateId, survivorEntityId: survivorId, evidenceSourceRecordId: evidenceId }))
      ]);
      if (!results || results.some(result => !result?.meta || result.meta.changes !== 1)) return json({ error: "Duplicate review could not be created." }, 409, cors);
      return json({ created: true, reviewId, status: "pending", candidateEntityId: candidateId, survivorEntityId: survivorId, destructiveMerge: false }, 201, cors);
    } catch { return json({ error: "Unable to create duplicate review." }, 409, cors); }
  }

  const mergeDecisionMatch = url.pathname.match(/^\/api\/admin\/sports-data\/merge-reviews\/([0-9a-f-]{36})\/decision$/i);
  if (request.method === "POST" && mergeDecisionMatch) {
    if (!mergeReviewGroup || !identity.groups.includes(mergeReviewGroup)) return json({ error: "Independent entity merge reviewer permission is required." }, 403, cors);
    const parsed = await readAdminDataBody(request, 4096);
    if (parsed.error) return new Response(parsed.error.body, { status: parsed.error.status, headers: { ...Object.fromEntries(parsed.error.headers), ...cors } });
    const decision = cleanText(parsed.body.decision, 20);
    const reason = cleanText(parsed.body.reason, 2000);
    if (!["approved","rejected"].includes(decision) || reason.length < 3) return json({ error: "Decision must be approved or rejected with a review reason." }, 400, cors);
    const reviewId = mergeDecisionMatch[1];
    const now = new Date().toISOString();
    try {
      const review = await env.DB.prepare("SELECT review.merge_review_id,registration.actor_user_id AS submitted_by FROM sports_entity_merge_reviews review LEFT JOIN security_audit_events registration ON registration.target_type = 'sports_merge_review' AND registration.target_id = review.merge_review_id AND registration.action = 'sports_data.merge_review_created' WHERE review.merge_review_id = ? AND review.status = 'pending' ORDER BY registration.occurred_at ASC LIMIT 1")
        .bind(reviewId).first();
      if (!review) return json({ error: "Pending merge review not found." }, 404, cors);
      if (!review.submitted_by) return json({ error: "Merge review submission audit evidence is missing; decision is blocked." }, 409, cors);
      if (review.submitted_by === actor.id) return json({ error: "The person who submitted a duplicate candidate cannot review it." }, 403, cors);
      const results = await env.DB.batch([
        env.DB.prepare("UPDATE sports_entity_merge_reviews SET status = ?,reviewer_user_id = ?,reviewed_at = ? WHERE merge_review_id = ? AND status = 'pending' AND EXISTS (SELECT 1 FROM security_audit_events WHERE target_type = 'sports_merge_review' AND target_id = ? AND action = 'sports_data.merge_review_created' AND actor_user_id <> ?)")
          .bind(decision, actor.id, now, reviewId, reviewId, actor.id),
        env.DB.prepare("INSERT INTO security_audit_events (id,actor_user_id,action,target_type,target_id,outcome,occurred_at,metadata_json) SELECT ?,?,'sports_data.merge_review_decided','sports_merge_review',?,'success',?,? WHERE EXISTS (SELECT 1 FROM sports_entity_merge_reviews WHERE merge_review_id = ? AND status = ? AND reviewer_user_id = ?)")
          .bind(crypto.randomUUID(), actor.id, reviewId, now, JSON.stringify({ decision, reason, destructiveMerge: false }), reviewId, decision, actor.id)
      ]);
      if (!results || results.some(result => !result?.meta || result.meta.changes !== 1)) return json({ error: "Merge review decision could not be committed." }, 409, cors);
      return json({ reviewed: true, reviewId, status: decision, destructiveMerge: false, reviewedAt: now }, 200, cors);
    } catch { return json({ error: "Unable to record merge review decision." }, 503, cors); }
  }

  if (request.method === "GET" && url.pathname === "/api/admin/sports-data/source-rights-queue") {
    if (!rightsReviewGroup || !identity.groups.includes(rightsReviewGroup)) return json({ error: "Independent source-rights reviewer permission is required." }, 403, cors);
    const status = url.searchParams.get("status") || "review_pending";
    if (!["unknown","review_pending","approved","restricted","prohibited"].includes(status)) return json({ error: "Unsupported source-rights status." }, 400, cors);
    try {
      const result = await env.DB.prepare("SELECT source.source_id,source.source_name,source.source_type,source.source_url,source.rights_status,source.notes,source.created_at,source.updated_at,(SELECT COUNT(*) FROM sports_data_source_rights_reviews review WHERE review.source_id = source.source_id) AS review_count,(SELECT review.decision FROM sports_data_source_rights_reviews review WHERE review.source_id = source.source_id ORDER BY review.created_at DESC LIMIT 1) AS latest_review_decision,(SELECT review.notes FROM sports_data_source_rights_reviews review WHERE review.source_id = source.source_id ORDER BY review.created_at DESC LIMIT 1) AS latest_review_notes,(SELECT review.created_at FROM sports_data_source_rights_reviews review WHERE review.source_id = source.source_id ORDER BY review.created_at DESC LIMIT 1) AS latest_reviewed_at FROM sports_data_sources source WHERE source.rights_status = ? ORDER BY source.created_at ASC LIMIT 100")
        .bind(status).all();
      return json({ sources: result?.results || [], status, countryCode: "AU", limit: 100 }, 200, cors);
    } catch { return json({ error: "Unable to load source-rights review queue." }, 503, cors); }
  }

  const rightsReviewMatch = url.pathname.match(/^\/api\/admin\/sports-data\/sources\/([0-9a-f-]{36})\/rights-review$/i);
  if (request.method === "POST" && rightsReviewMatch) {
    if (!rightsReviewGroup) return json({ error: "Independent source-rights reviewer access is not configured." }, 503, cors);
    if (!identity.groups.includes(rightsReviewGroup)) return json({ error: "Independent source-rights reviewer permission is required." }, 403, cors);
    const parsed = await readAdminDataBody(request, 4096);
    if (parsed.error) return new Response(parsed.error.body, { status: parsed.error.status, headers: { ...Object.fromEntries(parsed.error.headers), ...cors } });
    const body = parsed.body;
    const decision = cleanText(body.decision, 20);
    const notes = cleanText(body.notes, 2000);
    if (!["approved","restricted","prohibited"].includes(decision)) return json({ error: "Decision must be approved, restricted or prohibited." }, 400, cors);
    const sourceId = rightsReviewMatch[1];
    const now = new Date().toISOString();
    const reviewId = crypto.randomUUID();
    try {
      const source = await env.DB.prepare("SELECT source.source_id,source.rights_status,registration.actor_user_id AS registered_by FROM sports_data_sources source LEFT JOIN security_audit_events registration ON registration.target_type = 'sports_data_source' AND registration.target_id = source.source_id AND registration.action = 'sports_data.source_registered' WHERE source.source_id = ? ORDER BY registration.occurred_at ASC LIMIT 1")
        .bind(sourceId).first();
      if (!source) return json({ error: "Registered source not found." }, 404, cors);
      if (!source.registered_by) return json({ error: "Source registration audit evidence is missing; rights review is blocked." }, 409, cors);
      if (source.registered_by === actor.id) return json({ error: "The source registrant cannot review their own source rights." }, 403, cors);
      const results = await env.DB.batch([
        env.DB.prepare("INSERT INTO sports_data_source_rights_reviews (review_id,source_id,reviewer_user_id,decision,notes,created_at) SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM sports_data_sources source JOIN security_audit_events registration ON registration.target_type = 'sports_data_source' AND registration.target_id = source.source_id AND registration.action = 'sports_data.source_registered' WHERE source.source_id = ? AND registration.actor_user_id <> ?)")
          .bind(reviewId, sourceId, actor.id, decision, notes, now, sourceId, actor.id),
        env.DB.prepare("UPDATE sports_data_sources SET rights_status = ?,updated_at = ? WHERE source_id = ? AND EXISTS (SELECT 1 FROM sports_data_source_rights_reviews WHERE review_id = ?)")
          .bind(decision, now, sourceId, reviewId),
        env.DB.prepare("INSERT INTO security_audit_events (id,actor_user_id,action,target_type,target_id,outcome,occurred_at,metadata_json) SELECT ?,?,'sports_data.source_rights_reviewed','sports_data_source',?,'success',?,? WHERE EXISTS (SELECT 1 FROM sports_data_source_rights_reviews WHERE review_id = ?)")
          .bind(crypto.randomUUID(), actor.id, sourceId, now, JSON.stringify({ decision, reviewId }), reviewId)
      ]);
      if (!results || results.length !== 3 || results.some(result => !result?.meta || result.meta.changes !== 1)) return json({ error: "Source rights review could not be completed. Verify source registration and review eligibility." }, 409, cors);
      return json({ reviewed: true, sourceId, rightsStatus: decision, reviewId, reviewedAt: now }, 200, cors);
    } catch { return json({ error: "Unable to record source rights review." }, 503, cors); }
  }
  return json({ error: "Route not found." }, 404, cors);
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
    if (url.pathname.startsWith("/api/admin/sports-data/")) {
      if (url.pathname === "/api/admin/sports-data/quality" && request.method === "GET") return handleSportsDataAdmin(request, env, cors || {}, url);
      return handleSportsDataAdmin(request, env, cors || {}, url);
    }
    if (url.pathname === "/api/admin/role-assignments/revoke") {
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, cors || {});
      return handleRoleReviewApi(request, env, cors || {}, url);
    }
    if (/^\/api\/admin\/organizations\/[A-Za-z0-9_-]{2,80}\/role-reviewers$/.test(url.pathname)) {
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, cors || {});
      return handleRoleReviewApi(request, env, cors || {}, url);
    }
    if (url.pathname === "/api/admin/role-requests" || /^\/api\/admin\/role-requests\/[0-9a-f-]{36}\/review$/i.test(url.pathname)) {
      if (request.method !== "GET" && request.method !== "POST") return json({ error: "Method not allowed." }, 405, cors || {});
      return handleRoleReviewApi(request, env, cors || {}, url);
    }
    if (url.pathname === "/api/v1/me" || url.pathname.startsWith("/api/v1/me/")) {
      const roleRequestRoute = url.pathname === "/api/v1/me/role-requests" || /^\/api\/v1\/me\/role-requests\/[0-9a-f-]{36}\/cancel$/i.test(url.pathname);
      if (request.method !== "GET" && !(request.method === "PUT" && url.pathname === "/api/v1/me/preferences") && !(roleRequestRoute && request.method === "POST")) return json({ error: "Method not allowed." }, 405, cors || {});
      return handlePlatformApi(request, env, cors || {}, url);
    }
    if (request.method === "POST" && url.pathname === "/api/clubs/enquiries") return handleClubEnquiry(request, env, cors || {});
    if (url.pathname === "/api/admin/club-enquiries" || url.pathname.startsWith("/api/admin/club-enquiries/")) {
      if (request.method !== "GET" && request.method !== "PATCH") return json({ error: "Method not allowed." }, 405, cors || {});
      return handleAdminEnquiries(request, env, cors || {}, url);
    }
    if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, cors || {});
    if (url.pathname === "/api/health") {
      return json({ service: "sports-one-api", status: "ok", providerConfigured: Boolean(env.API_FOOTBALL_KEY), enquiriesConfigured: Boolean(env.DB), accountServiceConfigured: Boolean(env.DB && env.AUTH_ACCESS_TEAM_DOMAIN && env.AUTH_ACCESS_AUD) }, 200, cors || {});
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
