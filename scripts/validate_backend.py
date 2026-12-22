#!/usr/bin/env python3
"""Validate the D1 migration and key Cloudflare Access JWT guards."""
from pathlib import Path
import sqlite3
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
worker = ROOT / "backend/worker.js"
if not worker.is_file():
    print("ERROR: missing Worker source:", worker.relative_to(ROOT))
    sys.exit(1)

worker_source = worker.read_text(encoding="utf-8")
node_check = subprocess.run(
    ["node", "--check", str(worker)],
    cwd=ROOT,
    text=True,
    capture_output=True,
)
if node_check.returncode:
    print("ERROR: Cloudflare Worker JavaScript syntax check failed:")
    print(node_check.stderr or node_check.stdout)
    sys.exit(1)
print("Validated Cloudflare Worker JavaScript syntax.")
required_auth_checks = [
    'const issuer = env.CF_ACCESS_TEAM_DOMAIN.replace(/\\/+$/, "");',
    "claims.iss !== issuer",
    'fetch(issuer + "/cdn-cgi/access/certs"',
    "claims.aud.includes(env.CF_ACCESS_AUD)",
    "claims.exp <= Math.floor(Date.now() / 1000)",
    "claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > Math.floor(Date.now() / 1000))",
    "crypto.subtle.verify",
    "Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100",
    'const reference = url.pathname.split("/").pop() || "";',
    "function hasRequestOrigin(request)",
    "async function readLimitedBody(request, maxBytes)",
    "total += value.byteLength",
    "if (total > maxBytes)",
    "try { await reader.cancel(); } catch {}",
    'new TextDecoder("utf-8", { fatal: true })',
    "readLimitedBody(request, 12000)",
    "readLimitedBody(request, 2048)",
    'if (!allowed.includes(origin)) return null;',
    '"Access-Control-Allow-Origin": origin,',
    "function missingAdminWriteOrigin(request)",
    "function isJsonContentType(request)",
    "function isValidEnquiryReference(reference)",
    "function isExactAdminEnquiryRoute(pathname, reference)",
    "function isExactAdminEnquiriesListRoute(pathname)",
    "request.method === \"GET\" && !isExactAdminEnquiriesListRoute(url.pathname)",
    "!isJsonContentType(request)",
    "async function verifyPlatformIdentity(request, env)",
    r'const issuer = env.AUTH_ACCESS_TEAM_DOMAIN.replace(/\/+$/, "");',
    "env.AUTH_ACCESS_AUD",
    "claims.sub",
    "async function resolvePlatformUser(identity, env)",
    "identity_issuer = ? AND identity_subject = ?",
    "async function handlePlatformApi(request, env, cors, url)",
    'url.pathname === "/api/v1/me/preferences"',
    "readLimitedBody(request, 8192)",
    "env.DB.batch([",
    "preferences.updated",
    'url.pathname.startsWith("/api/v1/me/")',
    'url.pathname === "/api/v1/me/role-requests"',
    "role_requests request JOIN platform_roles role",
    "request.user_id = ? ORDER BY request.created_at DESC LIMIT 100",
    'request.method === "POST"',
    "membership_status = 'active'",
    "role.requested",
    "role.request.cancelled",
    "status = 'pending'",
    "reviewed_at = ? AND updated_at = ?",
    "claims.groups",
    "AUTH_ACCESS_ROLE_REVIEW_GROUP_ID",
    "AUTH_ACCESS_ROLE_GRANT_GROUP_ID",
    "AUTH_ACCESS_ROLE_REVOKE_GROUP_ID",
    "/api/admin/role-assignments/revoke",
    "canReview",
    "canGrant",
    "canRevoke",
    "role.assignment.revoked",
    "role_assignment_scopes SET revoked_at = ?",
    "scope.revoked_at IS NULL AND (scope.expires_at IS NULL OR scope.expires_at > ?)",
    "JOIN role_assignment_scopes scope ON scope.user_id = assignment.user_id AND scope.role_id = assignment.role_id WHERE assignment.user_id = ? AND scope.revoked_at IS NULL",
    "ON CONFLICT(user_id, role_id, scope_type, scope_id) DO UPDATE SET granted_at = excluded.granted_at",
    "Reviewers cannot revoke their own assignments",
    "async function handleRoleReviewApi(request, env, cors, url)",
    'url.pathname === "/api/admin/role-requests"',
    "role.request.approved",
    "protected_role.role_key IN ('platform_admin','super_admin')",
    "role.request.rejected",
    "role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, expires_at, revoked_at)",
    "organization_role_reviewer_delegations",
    "organization.role_reviewer.delegated",
    "organization.role_reviewer.revoked",
    "delegation.can_review = 1",
    "delegation.can_grant = 1",
    "delegation.can_revoke = 1",
    "Only an active organization owner or admin can manage reviewer delegations",
    "delegator_membership.membership_role IN ('owner','admin')",
    "organization.status = 'verified'",
    "delegated_org.status = 'verified'",
    "approval_org.status = 'verified'",
]
admin_handler_start = worker_source.find("async function handleAdminEnquiries(request, env, cors, url)")
admin_origin_guard = worker_source.find("if (missingAdminWriteOrigin(request))", admin_handler_start)
admin_auth_check = worker_source.find("const adminEmail = await verifyAdmin(request, env);", admin_handler_start)
if admin_handler_start < 0 or admin_origin_guard < 0 or admin_auth_check < 0 or admin_origin_guard > admin_auth_check:
    print("ERROR: admin PATCH Origin guard must run before Access JWT verification")
    sys.exit(1)


platform_identity_start = worker_source.find("async function handlePlatformApi(request, env, cors, url)")
identity_verify_call = worker_source.find("const identity = await verifyPlatformIdentity(request, env);", platform_identity_start)
user_resolve_call = worker_source.find("resolvePlatformUser(identity, env)", identity_verify_call)
if platform_identity_start < 0 or identity_verify_call < 0 or user_resolve_call < 0 or identity_verify_call > user_resolve_call:
    print("ERROR: platform user must be resolved only after verified Access identity")
    sys.exit(1)

# Role-request routes must be behind verified account identity and allow only the
# intended HTTP methods. Pending requests must never create a role assignment.
role_api_start = worker_source.find('if (url.pathname === "/api/v1/me/role-requests" && request.method === "POST")')
role_cancel_start = worker_source.find('if (cancelMatch && request.method === "POST")')
dispatcher_start = worker_source.find('const roleRequestRoute = url.pathname === "/api/v1/me/role-requests"')
if role_api_start < 0 or role_cancel_start < 0 or dispatcher_start < 0:
    print("ERROR: self-service role-request API routes or method gate are missing")
    sys.exit(1)
role_create_handler = worker_source[role_api_start:role_cancel_start]
if "INSERT INTO user_role_assignments" in role_create_handler or "INSERT INTO role_assignment_scopes" in role_create_handler:
    print("ERROR: submitting a role request must not grant a role or scope")
    sys.exit(1)
if "membership_status = 'active'" not in role_create_handler or "role.requested" not in role_create_handler:
    print("ERROR: organization membership or role request audit guard is missing")
    sys.exit(1)
role_cancel_handler = worker_source[role_cancel_start:worker_source.find('return json({ error: "Route not found." }, 404, cors);', role_cancel_start)]
if "WHERE id = ? AND user_id = ? AND status = 'pending'" not in role_cancel_handler:
    print("ERROR: role request cancellation must be limited to caller's pending request")
    sys.exit(1)
if "INSERT INTO security_audit_events" not in role_cancel_handler or "WHERE EXISTS" not in role_cancel_handler:
    print("ERROR: role cancellation audit must be conditional on a successful state transition")
    sys.exit(1)
if "env.DB.batch([" not in role_cancel_handler:
    print("ERROR: role cancellation state change and audit must be atomic")
    sys.exit(1)
if 'roleRequestRoute && request.method === "POST"' not in worker_source:
    print("ERROR: role request routes must be explicitly POST-gated in the Worker dispatcher")
    sys.exit(1)

# Reviewer operations require a verified Access group. Granting additionally
# requires a separately configured group and excludes platform-admin roles.
review_start = worker_source.find("async function handleRoleReviewApi(request, env, cors, url)")
review_end = worker_source.find("async function handlePlatformApi", review_start)
if review_start < 0 or review_end < 0:
    print("ERROR: role review handler is missing")
    sys.exit(1)
review_source = worker_source[review_start:review_end]
for guard in ("identity.groups.includes(reviewerGroup)", "identity.groups.includes(grantGroup)",
              "protected_role.role_key IN ('platform_admin','super_admin')", "membership_status = 'active'",
              "reviewed_by = ?", "role_requests.user_id <> ?", "env.DB.batch(statements)", "role.request.approved",
              "role.request.rejected"):
    if guard not in review_source:
        print("ERROR: role review security guard missing:", guard)
        sys.exit(1)
if 'return handleRoleReviewApi(request, env, cors || {}, url);' not in worker_source:
    print("ERROR: role review dispatcher is missing")
    sys.exit(1)
if 'url.pathname === "/api/admin/role-assignments/revoke"' not in worker_source:
    print("ERROR: scoped role revocation route is missing")
    sys.exit(1)
if "AUTH_ACCESS_ROLE_REVOKE_GROUP_ID" not in review_source or "role.assignment.revoked" not in review_source:
    print("ERROR: separately gated scoped role revocation or audit is missing")
    sys.exit(1)

missing_auth_checks = [check for check in required_auth_checks if check not in worker_source]
if missing_auth_checks:
    print("ERROR: Worker Access JWT validation guard missing:", "; ".join(missing_auth_checks))
    sys.exit(1)

# Ensure both write handlers enforce the shared media-type policy before reading bodies.
club_start = worker_source.find("async function handleClubEnquiry(request, env, cors)")
admin_start = worker_source.find("async function handleAdminEnquiries(request, env, cors, url)")
if club_start < 0 or admin_start < 0:
    print("ERROR: unable to locate enquiry handlers for JSON content-type guards")
    sys.exit(1)
club_handler = worker_source[club_start:admin_start]
admin_handler = worker_source[admin_start:]
for handler_name, handler_source in (("club enquiry", club_handler), ("admin enquiry", admin_handler)):
    media_guard = handler_source.find("if (!isJsonContentType(request))")
    body_read = handler_source.find("readLimitedBody(request,")
    if media_guard < 0 or body_read < 0 or media_guard > body_read:
        print("ERROR: " + handler_name + " handler must validate JSON Content-Type before reading its body")
        sys.exit(1)

# Exercise the streaming body reader with real Web API request streams in Node.
helper_start = worker_source.find("async function readLimitedBody(request, maxBytes)")
helper_end = worker_source.find("async function handleClubEnquiry", helper_start)
if helper_start < 0 or helper_end < 0:
    print("ERROR: unable to isolate Worker request body reader for runtime tests")
    sys.exit(1)
body_reader = worker_source[helper_start:helper_end]
cors_start = worker_source.find("function hasRequestOrigin(request)")
cors_end = worker_source.find("async function providerRequest", cors_start)
if cors_start < 0 or cors_end < 0:
    print("ERROR: unable to isolate Worker CORS and date helpers for runtime tests")
    sys.exit(1)
cors_and_date_helpers = worker_source[cors_start:cors_end]
admin_route_start = worker_source.find("function isValidEnquiryReference(reference)")
admin_route_end = worker_source.find("async function verifyAdmin", admin_route_start)
if admin_route_start < 0 or admin_route_end < 0:
    print("ERROR: unable to isolate admin route validation helpers for runtime tests")
    sys.exit(1)
admin_route_helpers = worker_source[admin_route_start:admin_route_end]
platform_identity_start = worker_source.find("function decodeJwtPart(value)")
platform_identity_end = worker_source.find("async function resolvePlatformUser(identity, env)", platform_identity_start)
if platform_identity_start < 0 or platform_identity_end < 0:
    print("ERROR: unable to isolate platform Access identity verifier")
    sys.exit(1)
platform_identity_helpers = worker_source[platform_identity_start:platform_identity_end]
runtime_test = body_reader + cors_and_date_helpers + admin_route_helpers + platform_identity_helpers + r"""
import assert from "node:assert/strict";
function cleanText(value, max) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
const productionOrigin = "https://smgstore215-prog.github.io";
const generated = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true, ["sign", "verify"]
);
const signingJwk = await crypto.subtle.exportKey("jwk", generated.publicKey);
signingJwk.kid = "platform-test-key";
const encodePart = value => Buffer.from(JSON.stringify(value)).toString("base64url");
async function makeAccessToken(claims) {
  const header = encodePart({ alg: "RS256", typ: "JWT", kid: "platform-test-key" });
  const payload = encodePart(claims);
  const input = header + "." + payload;
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", generated.privateKey, new TextEncoder().encode(input));
  return input + "." + Buffer.from(signature).toString("base64url");
}
globalThis.fetch = async () => new Response(JSON.stringify({ keys: [signingJwk] }), {
  status: 200, headers: { "Content-Type": "application/json" }
});
const nowSeconds = Math.floor(Date.now() / 1000);
const baseClaims = { iss: "https://team.example", aud: ["sports-one-aud"], groups: ["reviewers", "role-granters"], sub: "identity-subject-1", email: "athlete@example.com", name: "Test Athlete", exp: nowSeconds + 300, nbf: nowSeconds - 10 };
const authEnv = { AUTH_ACCESS_TEAM_DOMAIN: "https://team.example/", AUTH_ACCESS_AUD: "sports-one-aud" };
const makeAuthRequest = async claims => new Request("https://api.example/api/v1/me", {
  headers: { "Cf-Access-Jwt-Assertion": await makeAccessToken(claims) }
});
const validIdentity = await verifyPlatformIdentity(await makeAuthRequest(baseClaims), authEnv);
assert.equal(validIdentity.subject, "identity-subject-1");
assert.equal(validIdentity.email, "athlete@example.com");
assert.deepEqual(validIdentity.groups, ["reviewers", "role-granters"]);
assert.equal(await verifyPlatformIdentity(await makeAuthRequest({ ...baseClaims, exp: nowSeconds - 1 }), authEnv), null);
assert.equal(await verifyPlatformIdentity(await makeAuthRequest({ ...baseClaims, nbf: nowSeconds + 60 }), authEnv), null);
assert.equal(await verifyPlatformIdentity(await makeAuthRequest({ ...baseClaims, aud: ["wrong-audience"] }), authEnv), null);
assert.equal(await verifyPlatformIdentity(await makeAuthRequest({ ...baseClaims, iss: "https://attacker.example" }), authEnv), null);
assert.equal(await verifyPlatformIdentity(new Request("https://api.example"), authEnv), null);
const tamperedToken = await makeAccessToken(baseClaims);
const tamperedParts = tamperedToken.split(".");
tamperedParts[1] = encodePart({ ...baseClaims, email: "attacker@example.com" });
assert.equal(await verifyPlatformIdentity(new Request("https://api.example", {
  headers: { "Cf-Access-Jwt-Assertion": tamperedParts.join(".") }
}), authEnv), null);

const allowedRequest = new Request("https://api.example", {
  headers: { Origin: productionOrigin }
});
const deniedRequest = new Request("https://api.example", {
  headers: { Origin: "https://evil.example" }
});
assert.equal(corsHeaders(allowedRequest, {
  ALLOWED_ORIGINS: productionOrigin
})["Access-Control-Allow-Origin"], productionOrigin);
assert.equal(hasRequestOrigin(allowedRequest), true);
assert.equal(hasRequestOrigin(new Request("https://api.example")), false);
assert.equal(missingAdminWriteOrigin(new Request("https://api.example", { method: "PATCH" })), true);
assert.equal(missingAdminWriteOrigin(new Request("https://api.example", { method: "PATCH", headers: { Origin: productionOrigin } })), false);
assert.equal(missingAdminWriteOrigin(new Request("https://api.example")), false);
assert.equal(isJsonContentType(new Request("https://api.example", {
  headers: { "Content-Type": "application/json" }
})), true);
assert.equal(isJsonContentType(new Request("https://api.example", {
  headers: { "Content-Type": "Application/JSON; charset=utf-8" }
})), true);
assert.equal(isJsonContentType(new Request("https://api.example", {
  headers: { "Content-Type": " application/json ; charset=UTF-8 " }
})), true);
assert.equal(isJsonContentType(new Request("https://api.example", {
  headers: { "Content-Type": "application/jsonp" }
})), false);
assert.equal(isJsonContentType(new Request("https://api.example", {
  headers: { "Content-Type": "text/json" }
})), false);
assert.equal(isJsonContentType(new Request("https://api.example")), false);
const validReference = "123e4567-e89b-42d3-a456-426614174000";
assert.equal(isValidEnquiryReference(validReference), true);
assert.equal(isValidEnquiryReference("not-a-uuid"), false);
assert.equal(isValidEnquiryReference("123e4567-e89b-12d3-a456-426614174000"), false);
assert.equal(isExactAdminEnquiryRoute(
  "/api/admin/club-enquiries/" + validReference, validReference
), true);
assert.equal(isExactAdminEnquiryRoute(
  "/api/admin/club-enquiries/" + validReference + "/extra", validReference
), false);
assert.equal(isExactAdminEnquiryRoute(
  "/api/admin/club-enquiries/other", validReference
), false);
assert.equal(isExactAdminEnquiriesListRoute("/api/admin/club-enquiries"), true);
assert.equal(isExactAdminEnquiriesListRoute("/api/admin/club-enquiries/"), false);
assert.equal(isExactAdminEnquiriesListRoute("/api/admin/club-enquiries/extra"), false);
assert.equal(corsHeaders(deniedRequest, {
  ALLOWED_ORIGINS: productionOrigin
}), null);
assert.equal(corsHeaders(allowedRequest, {
  ALLOWED_ORIGINS: productionOrigin + ", https://other.example"
})["Access-Control-Allow-Origin"], productionOrigin);
assert.deepEqual(corsHeaders(new Request("https://api.example"), {}), {});
assert.equal(validDate("2024-02-29"), true);
assert.equal(validDate("2025-02-29"), false);
assert.equal(validDate("2026-13-01"), false);
assert.equal(validDate("2026-2-01"), false);
assert.equal(validDate("not-a-date"), false);
const valid = new Request("https://example.test", {
  method: "POST", body: '{"ok":true}', duplex: "half"
});
assert.equal(await readLimitedBody(valid, 32), '{"ok":true}');
const oversized = new Request("https://example.test", {
  method: "POST",
  body: new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(8));
      controller.enqueue(new Uint8Array(8));
    }
  }),
  duplex: "half"
});
assert.equal(await readLimitedBody(oversized, 10), null);
const cancelFailure = new Request("https://example.test", {
  method: "POST",
  body: new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(8));
      controller.enqueue(new Uint8Array(8));
    },
    cancel() { throw new Error("cancel failed"); }
  }),
  duplex: "half"
});
assert.equal(await readLimitedBody(cancelFailure, 10), null);
const exactLimit = new Request("https://example.test", {
  method: "POST", body: new Uint8Array(10), duplex: "half"
});
assert.equal((await readLimitedBody(exactLimit, 10)).length, 10);
const malformed = new Request("https://example.test", {
  method: "POST", body: new Uint8Array([0xff]), duplex: "half"
});
await assert.rejects(() => readLimitedBody(malformed, 10), TypeError);
const brokenStream = new Request("https://example.test", {
  method: "POST",
  body: new ReadableStream({
    start(controller) { controller.error(new Error("stream failed")); },
    cancel() { throw new Error("cancel failed"); }
  }),
  duplex: "half"
});
await assert.rejects(
  () => readLimitedBody(brokenStream, 10),
  /Unable to read request body/
);
"""
try:
    result = subprocess.run(
        ["node", "--input-type=module", "-e", runtime_test],
        text=True, capture_output=True, check=False
    )
    if result.returncode:
        raise AssertionError((result.stderr or result.stdout).strip())
except (FileNotFoundError, AssertionError) as exc:
    print("ERROR: Worker request body runtime tests failed:", exc)
    sys.exit(1)

migration = ROOT / "backend/migrations/0001_create_club_enquiries.sql"
if not migration.is_file():
    print("ERROR: missing D1 migration:", migration.relative_to(ROOT))
    sys.exit(1)

try:
    connection = sqlite3.connect(":memory:")
    connection.executescript(migration.read_text(encoding="utf-8"))
    columns = {row[1]: row for row in connection.execute("PRAGMA table_info(club_enquiries)")}
    required = {"id", "reference", "club_name", "participant_name", "email",
                "enquiry_type", "age_group", "message", "status", "created_at"}
    missing = required - columns.keys()
    if missing:
        raise AssertionError("missing columns: " + ", ".join(sorted(missing)))
    indexes = {row[1] for row in connection.execute("PRAGMA index_list(club_enquiries)")}
    expected_indexes = {"idx_club_enquiries_created_at", "idx_club_enquiries_status"}
    if not expected_indexes.issubset(indexes):
        raise AssertionError("missing indexes: " + ", ".join(sorted(expected_indexes - indexes)))
    connection.execute(
        "INSERT INTO club_enquiries (reference, club_name, participant_name, email, enquiry_type, created_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        ("test-reference", "Test Club", "Test Person", "test@example.com", "General enquiry", "2026-01-01T00:00:00Z")
    )
    try:
        connection.execute("UPDATE club_enquiries SET status='invalid' WHERE reference='test-reference'")
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("status CHECK constraint did not reject an invalid value")

    platform_migration = ROOT / "backend/migrations/0002_platform_foundation.sql"
    if not platform_migration.is_file():
        raise AssertionError("missing platform D1 migration: backend/migrations/0002_platform_foundation.sql")
    connection.executescript(platform_migration.read_text(encoding="utf-8"))
    expected_tables = {"platform_users", "user_preferences", "platform_roles",
                       "user_role_assignments", "organizations", "organization_memberships",
                       "guardian_links", "user_consents", "security_audit_events"}
    actual_tables = {row[0] for row in connection.execute(
        "SELECT name FROM sqlite_master WHERE type='table'"
    )}
    if not expected_tables.issubset(actual_tables):
        raise AssertionError("missing platform tables: " + ", ".join(sorted(expected_tables - actual_tables)))
    user_columns = {row[1] for row in connection.execute("PRAGMA table_info(platform_users)")}
    required_user_columns = {"id", "identity_issuer", "identity_subject", "email_normalized",
                             "display_name", "preferred_language", "account_status"}
    if not required_user_columns.issubset(user_columns):
        raise AssertionError("platform_users is missing identity/profile columns")
    connection.execute(
        "INSERT INTO platform_users (id, identity_issuer, identity_subject, email_normalized, display_name, created_at, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        ("user-1", "https://team.example", "subject-1", "athlete@example.com", "Test Athlete", "2026-01-01", "2026-01-01")
    )
    connection.execute(
        "INSERT INTO platform_users (id, identity_issuer, identity_subject, email_normalized, display_name, created_at, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        ("user-2", "https://team.example", "subject-2", "reviewer@example.com", "Test Reviewer", "2026-01-01", "2026-01-01")
    )
    connection.execute(
        "INSERT INTO organizations (id, organization_type, name, status, created_by, created_at, updated_at) "
        "VALUES (?, 'club', ?, 'verified', ?, ?, ?)",
        ("org-1", "Test Club", "user-1", "2026-01-01", "2026-01-01")
    )
    connection.execute(
        "INSERT INTO organization_memberships (organization_id, user_id, membership_role, membership_status, created_at) "
        "VALUES ('org-1', 'user-1', 'owner', 'active', '2026-01-01')"
    )
    connection.execute(
        "INSERT INTO organization_memberships (organization_id, user_id, membership_role, membership_status, created_at) "
        "VALUES ('org-1', 'user-2', 'staff', 'active', '2026-01-01')"
    )
    connection.execute(
        "INSERT INTO user_preferences (user_id, primary_field, sports_json, skill_level, goals_json, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        ("user-1", "Athlete", '["Cricket","Football"]', "beginner", '["fitness"]', "2026-01-01")
    )
    try:
        connection.execute(
            "INSERT INTO user_preferences (user_id, skill_level, updated_at) VALUES (?, ?, ?)",
            ("user-1", "superuser", "2026-01-01")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("skill-level CHECK constraint did not reject an invalid value")
    role_migration = ROOT / "backend/migrations/0003_role_lifecycle_and_permissions.sql"
    if not role_migration.is_file():
        raise AssertionError("missing role lifecycle migration: backend/migrations/0003_role_lifecycle_and_permissions.sql")
    connection.executescript(role_migration.read_text(encoding="utf-8"))
    delegation_migration = ROOT / "backend/migrations/0004_organization_role_reviewer_delegations.sql"
    if not delegation_migration.is_file():
        raise AssertionError("missing organization reviewer delegation migration")
    connection.executescript(delegation_migration.read_text(encoding="utf-8"))
    role_tables = {row[0] for row in connection.execute(
        "SELECT name FROM sqlite_master WHERE type='table'"
    )}
    required_role_tables = {"role_requests", "platform_permissions", "role_permission_grants", "role_assignment_scopes", "organization_role_reviewer_delegations"}
    if not required_role_tables.issubset(role_tables):
        raise AssertionError("missing role lifecycle tables: " + ", ".join(sorted(required_role_tables - role_tables)))
    connection.execute(
        "INSERT INTO organization_role_reviewer_delegations "
        "(id, organization_id, reviewer_user_id, delegated_by_user_id, can_review, can_grant, can_revoke, created_at, expires_at) "
        "VALUES (?, ?, ?, ?, 1, 1, 0, ?, ?)",
        ("delegation-1", "org-1", "user-2", "user-1", "2026-01-01", "2027-01-01")
    )
    active_delegation = connection.execute(
        "SELECT can_review, can_grant, can_revoke FROM organization_role_reviewer_delegations "
        "WHERE organization_id=? AND reviewer_user_id=? AND revoked_at IS NULL AND expires_at > ?",
        ("org-1", "user-2", "2026-06-01")
    ).fetchone()
    if active_delegation != (1, 1, 0):
        raise AssertionError("active organization reviewer delegation did not preserve its scoped capabilities")
    connection.execute(
        "UPDATE organization_role_reviewer_delegations SET revoked_at=? WHERE id=?",
        ("2026-06-02", "delegation-1")
    )
    revoked_delegation = connection.execute(
        "SELECT COUNT(*) FROM organization_role_reviewer_delegations "
        "WHERE id=? AND revoked_at IS NULL",
        ("delegation-1",)
    ).fetchone()[0]
    if revoked_delegation:
        raise AssertionError("revoked organization reviewer delegation remained active")

    # Exercise the same capability and delegator-membership predicates used by
    # the review queue, approval path and scoped revocation endpoint.
    connection.execute(
        "UPDATE organization_role_reviewer_delegations "
        "SET can_review=1, can_grant=0, can_revoke=1, created_at=?, expires_at=?, revoked_at=NULL "
        "WHERE id=?",
        ("2026-06-03", "2027-01-01", "delegation-1")
    )
    delegation_access_sql = (
        "SELECT can_review, can_grant, can_revoke FROM organization_role_reviewer_delegations delegation "
        "WHERE delegation.organization_id=? AND delegation.reviewer_user_id=? "
        "AND delegation.revoked_at IS NULL AND (delegation.expires_at IS NULL OR delegation.expires_at > ?) "
        "AND EXISTS (SELECT 1 FROM organizations organization WHERE organization.id=delegation.organization_id AND organization.status='verified') "
        "AND EXISTS (SELECT 1 FROM organization_memberships membership "
        "WHERE membership.organization_id=delegation.organization_id "
        "AND membership.user_id=delegation.delegated_by_user_id "
        "AND membership.membership_status='active' AND membership.membership_role IN ('owner','admin'))"
    )
    scoped_capabilities = connection.execute(
        delegation_access_sql, ("org-1", "user-2", "2026-06-01")
    ).fetchone()
    if scoped_capabilities != (1, 0, 1):
        raise AssertionError("delegated reviewer capabilities or active delegator membership were not enforced")
    expired_capabilities = connection.execute(
        delegation_access_sql, ("org-1", "user-2", "2028-01-01")
    ).fetchone()
    if expired_capabilities is not None:
        raise AssertionError("expired organization reviewer delegation remained effective")
    connection.execute(
        "UPDATE organization_memberships SET membership_role='staff' "
        "WHERE organization_id='org-1' AND user_id='user-1'"
    )
    demoted_capabilities = connection.execute(
        delegation_access_sql, ("org-1", "user-2", "2026-06-01")
    ).fetchone()
    if demoted_capabilities is not None:
        raise AssertionError("delegation remained effective after its owner/admin delegator was demoted")
    connection.execute(
        "UPDATE organization_memberships SET membership_role='owner' "
        "WHERE organization_id='org-1' AND user_id='user-1'"
    )
    # Verify delegated review decisions and revocation stay within the exact
    # organization and capability granted by the active delegation.
    delegated_decision_sql = (
        "SELECT 1 FROM organization_role_reviewer_delegations delegation "
        "JOIN organizations delegated_org ON delegated_org.id=delegation.organization_id AND delegated_org.status='verified' "
        "WHERE delegation.organization_id=? AND delegation.reviewer_user_id=? "
        "AND delegation.can_review=1 AND (?='rejected' OR delegation.can_grant=1) "
        "AND delegation.revoked_at IS NULL "
        "AND (delegation.expires_at IS NULL OR delegation.expires_at > ?) "
        "AND EXISTS (SELECT 1 FROM organizations organization WHERE organization.id=delegation.organization_id AND organization.status='verified') "
        "AND EXISTS (SELECT 1 FROM organization_memberships owner_membership "
        "WHERE owner_membership.organization_id=delegation.organization_id "
        "AND owner_membership.user_id=delegation.delegated_by_user_id "
        "AND owner_membership.membership_status='active' "
        "AND owner_membership.membership_role IN ('owner','admin'))"
    )
    can_reject = connection.execute(
        delegated_decision_sql, ("org-1", "user-2", "rejected", "2026-06-10")
    ).fetchone()
    if can_reject is None:
        raise AssertionError("review-only delegate could not reject an organization request")
    connection.execute("UPDATE organizations SET status='suspended' WHERE id='org-1'")
    suspended_org_capabilities = connection.execute(
        delegated_decision_sql, ("org-1", "user-2", "rejected", "2026-06-10")
    ).fetchone()
    if suspended_org_capabilities is not None:
        raise AssertionError("delegated reviewer authority remained active for a suspended organization")
    connection.execute("UPDATE organizations SET status='verified' WHERE id='org-1'")
    connection.execute("UPDATE organizations SET status='suspended' WHERE id='org-1'")
    owner_deactivation_sql = (
        "SELECT 1 FROM organization_memberships membership "
        "JOIN organizations organization ON organization.id=membership.organization_id "
        "WHERE membership.organization_id=? AND membership.user_id=? "
        "AND membership.membership_status='active' AND membership.membership_role IN ('owner','admin') "
        "AND (?=0 OR organization.status='verified')"
    )
    owner_can_revoke = connection.execute(
        owner_deactivation_sql, ("org-1", "user-1", 0)
    ).fetchone()
    owner_cannot_reactivate = connection.execute(
        owner_deactivation_sql, ("org-1", "user-1", 1)
    ).fetchone()
    if owner_can_revoke is None or owner_cannot_reactivate is not None:
        raise AssertionError("suspended organization must permit delegation revocation but block new delegations")
    connection.execute("UPDATE organizations SET status='verified' WHERE id='org-1'")
    cannot_approve = connection.execute(
        delegated_decision_sql, ("org-1", "user-2", "approved", "2026-06-10")
    ).fetchone()
    if cannot_approve is not None:
        raise AssertionError("review-only delegate was allowed to approve/grant a role")
    wrong_org = connection.execute(
        delegated_decision_sql, ("org-2", "user-2", "rejected", "2026-06-10")
    ).fetchone()
    if wrong_org is not None:
        raise AssertionError("organization delegate could review a different organization")
    delegated_revoke_sql = (
        "SELECT 1 FROM organization_role_reviewer_delegations delegation "
        "JOIN organizations delegated_org ON delegated_org.id=delegation.organization_id AND delegated_org.status='verified' "
        "WHERE delegation.organization_id=? AND delegation.reviewer_user_id=? "
        "AND delegation.can_review=1 AND delegation.can_revoke=1 "
        "AND delegation.revoked_at IS NULL "
        "AND (delegation.expires_at IS NULL OR delegation.expires_at > ?) "
        "AND EXISTS (SELECT 1 FROM organization_memberships owner_membership "
        "WHERE owner_membership.organization_id=delegation.organization_id "
        "AND owner_membership.user_id=delegation.delegated_by_user_id "
        "AND owner_membership.membership_status='active' "
        "AND owner_membership.membership_role IN ('owner','admin'))"
    )
    can_revoke_exact_org = connection.execute(
        delegated_revoke_sql, ("org-1", "user-2", "2026-06-10")
    ).fetchone()
    if can_revoke_exact_org is None:
        raise AssertionError("delegate with revoke capability could not access its organization scope")
    cannot_revoke_other_org = connection.execute(
        delegated_revoke_sql, ("org-2", "user-2", "2026-06-10")
    ).fetchone()
    if cannot_revoke_other_org is not None:
        raise AssertionError("organization delegate could revoke a role in another organization")
    connection.execute("UPDATE organizations SET status='suspended' WHERE id='org-1'")
    cannot_revoke_suspended_org = connection.execute(
        delegated_revoke_sql, ("org-1", "user-2", "2026-06-10")
    ).fetchone()
    if cannot_revoke_suspended_org is not None:
        raise AssertionError("delegated reviewer could revoke a role while organization was suspended")
    connection.execute("UPDATE organizations SET status='verified' WHERE id='org-1'")
    try:
        connection.execute(
            "INSERT INTO organization_role_reviewer_delegations "
            "(id, organization_id, reviewer_user_id, delegated_by_user_id, can_review, can_grant, can_revoke, created_at) "
            "VALUES (?, ?, ?, ?, 0, 1, 0, ?)",
            ("delegation-invalid", "org-1", "user-2", "user-1", "2026-01-01")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("delegation granted without review capability was accepted")
    role_count = connection.execute("SELECT COUNT(*) FROM platform_roles").fetchone()[0]
    if role_count != 17:
        raise AssertionError(f"expected 17 canonical role definitions, found {role_count}")
    if connection.execute("SELECT COUNT(*) FROM user_role_assignments").fetchone()[0] != 0:
        raise AssertionError("role catalogue migration must not grant roles to existing users")
    restricted_grants = connection.execute(
        "SELECT COUNT(*) FROM role_permission_grants grant_row "
        "JOIN platform_permissions permission ON permission.permission_key = grant_row.permission_key "
        "WHERE permission.sensitivity = 'restricted'"
    ).fetchone()[0]
    if restricted_grants:
        raise AssertionError("restricted permissions must not be included in baseline role grants")
    connection.execute(
        "INSERT INTO role_requests (id, user_id, role_id, requested_scope, created_at, updated_at) "
        "VALUES (?, ?, ?, 'global', ?, ?)",
        ("request-1", "user-1", "coach", "2026-01-01", "2026-01-01")
    )
    try:
        connection.execute(
            "INSERT INTO role_requests (id, user_id, role_id, requested_scope, created_at, updated_at) "
            "VALUES (?, ?, ?, 'global', ?, ?)",
            ("request-duplicate", "user-1", "coach", "2026-01-02", "2026-01-02")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("duplicate pending role request was not rejected")
    try:
        connection.execute(
            "INSERT INTO role_requests (id, user_id, role_id, requested_scope, organization_id, created_at, updated_at) "
            "VALUES (?, ?, ?, 'organization', NULL, ?, ?)",
            ("request-invalid-scope", "user-1", "coach", "2026-01-03", "2026-01-03")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("organization role request without organization_id was accepted")
    try:
        connection.execute(
            "UPDATE role_requests SET status='approved' WHERE id='request-1'"
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("approved role request without reviewed_at was accepted")
    connection.execute(
        "UPDATE role_requests SET status='cancelled', reviewed_at=?, updated_at=? WHERE id='request-1'",
        ("2026-01-04", "2026-01-04")
    )
    cancellation_audit_sql = (
        "INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) "
        "SELECT ?, ?, 'role.request.cancelled', 'role_request', ?, 'success', ?, '{}' "
        "WHERE EXISTS (SELECT 1 FROM role_requests WHERE id = ? AND user_id = ? AND status = 'cancelled' AND reviewed_at = ? AND updated_at = ?)"
    )
    connection.execute(
        cancellation_audit_sql,
        ("audit-cancel-1", "user-1", "request-1", "2026-01-04", "request-1", "user-1", "2026-01-04", "2026-01-04")
    )
    if connection.execute("SELECT COUNT(*) FROM security_audit_events WHERE action='role.request.cancelled'").fetchone()[0] != 1:
        raise AssertionError("successful role request cancellation audit was not recorded")
    connection.execute(
        cancellation_audit_sql,
        ("audit-cancel-duplicate", "user-1", "request-1", "2026-01-05", "request-1", "user-1", "2026-01-05", "2026-01-05")
    )
    if connection.execute("SELECT COUNT(*) FROM security_audit_events WHERE action='role.request.cancelled'").fetchone()[0] != 1:
        raise AssertionError("unsuccessful role request cancellation must not write a success audit")
    connection.execute(
        "INSERT INTO role_requests (id, user_id, role_id, requested_scope, created_at, updated_at) "
        "VALUES (?, ?, ?, 'global', ?, ?)",
        ("request-after-cancel", "user-1", "coach", "2026-01-05", "2026-01-05")
    )
    connection.execute(
        "UPDATE role_requests SET status='approved', reviewed_at=?, reviewed_by=?, updated_at=? "
        "WHERE id='request-after-cancel'",
        ("2026-01-06", "user-1", "2026-01-06")
    )
    connection.execute(
        "INSERT INTO user_role_assignments (user_id, role_id, granted_by, granted_at) "
        "VALUES (?, ?, ?, ?)",
        ("user-1", "coach", "user-1", "2026-01-06")
    )
    connection.execute(
        "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, granted_at) "
        "VALUES (?, ?, 'global', ?)",
        ("user-1", "coach", "2026-01-06")
    )
    try:
        connection.execute(
            "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, granted_at) "
            "VALUES (?, ?, 'global', ?)",
            ("user-1", "coach", "2026-01-07")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("duplicate global role scope was accepted")
    try:
        connection.execute(
            "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at) "
            "VALUES (?, ?, 'organization', '', ?)",
            ("user-1", "coach", "2026-01-06")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("organization role scope without a scope_id was accepted")
    connection.execute(
        "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, expires_at) "
        "VALUES (?, ?, 'organization', ?, ?, ?)",
        ("user-1", "coach", "org-1", "2026-01-06", "2027-01-06")
    )
    try:
        connection.execute(
            "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, revoked_at) "
            "VALUES (?, ?, 'organization', ?, ?, ?)",
            ("user-1", "coach", "org-revoked-invalid", "2026-01-06", "2026-01-05")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("role scope revoked before grant time was accepted")
    try:
        connection.execute(
            "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, expires_at) "
            "VALUES (?, ?, 'organization', ?, ?, ?)",
            ("user-1", "coach", "org-2", "2026-01-06", "2026-01-05")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("role scope with expiry before grant time was accepted")
    try:
        connection.execute(
            "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at) "
            "VALUES (?, ?, 'global', 'not-null', ?)",
            ("user-1", "coach", "2026-01-06")
        )
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("global role scope with a scope_id was accepted")
    connection.execute(
        "UPDATE role_assignment_scopes SET revoked_at=? WHERE user_id=? AND role_id=? AND scope_type='global' AND scope_id='' AND revoked_at IS NULL",
        ("2026-01-07", "user-1", "coach")
    )
    active_global = connection.execute(
        "SELECT COUNT(*) FROM role_assignment_scopes WHERE user_id=? AND role_id=? AND scope_type='global' AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?)",
        ("user-1", "coach", "2026-01-08")
    ).fetchone()[0]
    if active_global != 0:
        raise AssertionError("revoked role scope remained active")
    connection.execute(
        "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, expires_at, revoked_at) "
        "VALUES (?, ?, 'global', '', ?, NULL, NULL) "
        "ON CONFLICT(user_id, role_id, scope_type, scope_id) DO UPDATE SET granted_at=excluded.granted_at, expires_at=NULL, revoked_at=NULL",
        ("user-1", "coach", "2026-01-08")
    )
    regranted = connection.execute(
        "SELECT granted_at, revoked_at FROM role_assignment_scopes WHERE user_id=? AND role_id=? AND scope_type='global' AND scope_id=''",
        ("user-1", "coach")
    ).fetchone()
    if regranted != ("2026-01-08", None):
        raise AssertionError("regrant did not reactivate the exact revoked scope")

    # Exercise reviewer approval eligibility and the role-grant/audit transaction
    # against SQLite using the same state predicates as the Worker.
    connection.execute(
        "INSERT INTO role_requests (id, user_id, role_id, requested_scope, created_at, updated_at) "
        "VALUES (?, ?, ?, 'global', ?, ?)",
        ("request-approve", "user-2", "coach", "2026-02-01", "2026-02-01")
    )
    approval_now = "2026-02-02T00:00:00Z"
    approval_sql = (
        "UPDATE role_requests SET status='approved', reviewed_by=?, reviewed_at=?, updated_at=? "
        "WHERE id=? AND status='pending' "
        "AND EXISTS (SELECT 1 FROM platform_users applicant WHERE applicant.id=role_requests.user_id AND applicant.account_status='active') "
        "AND (role_requests.requested_scope='global' OR EXISTS (SELECT 1 FROM organization_memberships membership "
        "WHERE membership.user_id=role_requests.user_id AND membership.organization_id=role_requests.organization_id AND membership.membership_status='active')) "
        "AND role_requests.user_id <> ? "
        "AND NOT EXISTS (SELECT 1 FROM platform_roles protected_role WHERE protected_role.id=role_requests.role_id AND protected_role.role_key IN ('platform_admin','super_admin')) "
        "AND NOT EXISTS (SELECT 1 FROM role_assignment_scopes active_scope WHERE active_scope.user_id=role_requests.user_id "
        "AND active_scope.role_id=role_requests.role_id "
        "AND active_scope.scope_type=CASE role_requests.requested_scope WHEN 'global' THEN 'global' ELSE 'organization' END "
        "AND active_scope.scope_id=CASE role_requests.requested_scope WHEN 'global' THEN '' ELSE role_requests.organization_id END "
        "AND active_scope.revoked_at IS NULL AND (active_scope.expires_at IS NULL OR active_scope.expires_at > ?))"
    )
    approved = connection.execute(
        approval_sql, ("user-1", approval_now, approval_now, "request-approve", "user-1", approval_now)
    )
    if approved.rowcount != 1:
        raise AssertionError("eligible reviewer could not approve a pending role request")
    connection.execute(
        "INSERT OR IGNORE INTO user_role_assignments (user_id, role_id, granted_by, granted_at) "
        "SELECT user_id, role_id, ?, ? FROM role_requests WHERE id=? AND status='approved' AND reviewed_by=? AND reviewed_at=?",
        ("user-1", approval_now, "request-approve", "user-1", approval_now)
    )
    connection.execute(
        "INSERT INTO role_assignment_scopes (user_id, role_id, scope_type, scope_id, granted_at, expires_at, revoked_at) "
        "SELECT request.user_id, request.role_id, 'global', '', ?, NULL, NULL FROM role_requests request "
        "JOIN user_role_assignments assignment ON assignment.user_id=request.user_id AND assignment.role_id=request.role_id "
        "WHERE request.id=? AND request.status='approved' AND request.reviewed_by=? AND request.reviewed_at=? "
        "ON CONFLICT(user_id, role_id, scope_type, scope_id) DO UPDATE SET granted_at=excluded.granted_at, expires_at=NULL, revoked_at=NULL",
        (approval_now, "request-approve", "user-1", approval_now)
    )
    connection.execute(
        "INSERT INTO security_audit_events (id, actor_user_id, action, target_type, target_id, outcome, occurred_at, metadata_json) "
        "SELECT ?, ?, 'role.request.approved', 'role_request', ?, 'success', ?, '{}' "
        "WHERE EXISTS (SELECT 1 FROM role_requests WHERE id=? AND status='approved' AND reviewed_by=? AND reviewed_at=?)",
        ("audit-approve-1", "user-1", "request-approve", approval_now, "request-approve", "user-1", approval_now)
    )
    approved_scope = connection.execute(
        "SELECT scope_type, scope_id, revoked_at FROM role_assignment_scopes WHERE user_id='user-2' AND role_id='coach' AND scope_type='global'"
    ).fetchone()
    if approved_scope != ("global", "", None):
        raise AssertionError("approval did not create the matching active role scope")
    if connection.execute(
        "SELECT COUNT(*) FROM security_audit_events WHERE action='role.request.approved' AND target_id='request-approve'"
    ).fetchone()[0] != 1:
        raise AssertionError("approved role request audit event was not recorded")

    connection.execute(
        "INSERT INTO role_requests (id, user_id, role_id, requested_scope, created_at, updated_at) "
        "VALUES (?, ?, ?, 'global', ?, ?)",
        ("request-self-review", "user-1", "athlete", "2026-02-03", "2026-02-03")
    )
    self_review = connection.execute(
        approval_sql, ("user-1", approval_now, approval_now, "request-self-review", "user-1", approval_now)
    )
    if self_review.rowcount != 0:
        raise AssertionError("self-review must not transition a pending request")

    connection.execute(
        "INSERT INTO role_requests (id, user_id, role_id, requested_scope, organization_id, created_at, updated_at) "
        "VALUES (?, ?, ?, 'organization', ?, ?, ?)",
        ("request-inactive-membership", "user-2", "referee", "org-1", "2026-02-04", "2026-02-04")
    )
    connection.execute(
        "UPDATE organization_memberships SET membership_status='revoked' "
        "WHERE organization_id='org-1' AND user_id='user-2'"
    )
    inactive_membership = connection.execute(
        "UPDATE role_requests SET status='approved', reviewed_by=?, reviewed_at=?, updated_at=? "
        "WHERE id=? AND status='pending' AND EXISTS (SELECT 1 FROM platform_users applicant "
        "WHERE applicant.id=role_requests.user_id AND applicant.account_status='active') "
        "AND EXISTS (SELECT 1 FROM organization_memberships membership WHERE membership.user_id=role_requests.user_id "
        "AND membership.organization_id=role_requests.organization_id AND membership.membership_status='active') "
        "AND role_requests.user_id <> ?",
        ("user-1", approval_now, approval_now, "request-inactive-membership", "user-1")
    )
    if inactive_membership.rowcount != 0:
        raise AssertionError("organization role approval must fail after applicant membership becomes inactive")
    connection.execute(
        "UPDATE organization_memberships SET membership_status='active' "
        "WHERE organization_id='org-1' AND user_id='user-2'"
    )
    connection.execute(
        "INSERT INTO role_requests (id, user_id, role_id, requested_scope, created_at, updated_at) "
        "VALUES (?, ?, ?, 'global', ?, ?)",
        ("request-rejected", "user-2", "referee", "2026-02-05", "2026-02-05")
    )
    connection.execute(
        "UPDATE role_requests SET status='rejected', reviewed_by=?, reviewed_at=?, updated_at=? "
        "WHERE id=? AND status='pending' AND user_id <> ?",
        ("user-1", approval_now, approval_now, "request-rejected", "user-1")
    )
    if connection.execute(
        "SELECT COUNT(*) FROM user_role_assignments WHERE user_id='user-2' AND role_id='referee'"
    ).fetchone()[0] != 0:
        raise AssertionError("rejected role request must not create a role assignment")

    print("Validated D1 migrations, identity/JWT guards, role lifecycle transitions, scoped assignments and least-privilege seeds.")
except (sqlite3.Error, AssertionError) as exc:
    print("ERROR: D1 migration validation failed:", exc)
    sys.exit(1)
finally:
    if "connection" in locals():
        connection.close()


onboarding_validator = ROOT / "scripts/validate_onboarding.py"
if not onboarding_validator.is_file():
    print("ERROR: missing onboarding prototype validator")
    sys.exit(1)
onboarding_result = subprocess.run(
    [sys.executable, str(onboarding_validator)],
    cwd=ROOT, text=True, capture_output=True, check=False
)
if onboarding_result.returncode:
    print("ERROR: onboarding prototype validation failed:")
    print(onboarding_result.stderr or onboarding_result.stdout)
    sys.exit(1)
print(onboarding_result.stdout.strip())

reviewer_console = ROOT / "prototypes/role-review-console/index.html"
if not reviewer_console.is_file():
    print("ERROR: missing reviewer console prototype")
    sys.exit(1)
reviewer_html = reviewer_console.read_text(encoding="utf-8")
for marker in (
    "/api/admin/role-requests?status=",
    "/api/admin/role-assignments/revoke",
    "/api/admin/organizations/",
    "delegationOrg",
    "delegationUser",
    "credentials:'include'",
    "role request",
    "roleKey",
    "scopeType",
    "scopeId",
    "aria-live",
    "textContent",
):
    if marker not in reviewer_html:
        print("ERROR: reviewer console is missing required control:", marker)
        sys.exit(1)
if "localStorage" in reviewer_html or "sessionStorage" in reviewer_html or "password" in reviewer_html or "access_token" in reviewer_html:
    print("ERROR: reviewer console must not store or collect access credentials")
    sys.exit(1)
if "innerHTML" in reviewer_html:
    print("ERROR: reviewer console must render API data with safe DOM text APIs")
    sys.exit(1)
print("Validated restricted reviewer console routes, session handling and safe rendering.")
