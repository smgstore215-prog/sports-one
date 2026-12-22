#!/usr/bin/env node
/**
 * HTTP-level contract tests for the actual Cloudflare Worker fetch handler.
 * Uses a signed test Access JWT and a deterministic D1 test double; it does not
 * claim to emulate Cloudflare Access or SQLite/D1 transaction semantics.
 */
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFile } from "node:fs/promises";

const workerSource = await readFile(new URL("../backend/worker.js", import.meta.url), "utf8");
const workerUrl = "data:text/javascript;base64," + Buffer.from(workerSource).toString("base64");
const workerModule = await import(workerUrl);
const worker = workerModule.default;

const encoder = new TextEncoder();
const b64url = bytes => Buffer.from(bytes).toString("base64url");
const { publicKey, privateKey } = await webcrypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const publicJwk = await webcrypto.subtle.exportKey("jwk", publicKey);
publicJwk.kid = "sports-one-http-test-key";
publicJwk.alg = "RS256";
publicJwk.use = "sig";

async function makeToken(groups = []) {
  const header = b64url(encoder.encode(JSON.stringify({ alg: "RS256", typ: "JWT", kid: publicJwk.kid })));
  const now = Math.floor(Date.now() / 1000);
  const claims = b64url(encoder.encode(JSON.stringify({
    iss: "https://sports-one-test.cloudflareaccess.com",
    aud: ["sports-one-test-audience"],
    sub: "access-subject-reviewer",
    email: "reviewer@example.test",
    name: "Test Reviewer",
    groups,
    iat: now,
    nbf: now - 5,
    exp: now + 300
  })));
  const unsigned = header + "." + claims;
  const signature = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, encoder.encode(unsigned));
  return unsigned + "." + b64url(signature);
}

class TestD1 {
  constructor({ batchChanges = 1 } = {}) {
    this.batchChanges = batchChanges;
    this.batchCalls = [];
    this.sqlCalls = [];
  }
  prepare(sql) {
    const db = this;
    const statement = {
      sql,
      values: [],
      bind(...values) { this.values = values; return this; },
      async first() {
        db.sqlCalls.push({ method: "first", sql, values: this.values });
        if (sql.includes("FROM platform_users WHERE identity_issuer")) {
          return { id: "reviewer-1", display_name: "Test Reviewer", preferred_language: "en", account_status: "active" };
        }
        if (sql.includes("FROM organization_memberships")) return { allowed: 1 };
        if (sql.includes("FROM platform_users WHERE id =")) return { active: 1 };
        return null;
      },
      async all() {
        db.sqlCalls.push({ method: "all", sql, values: this.values });
        return { results: [] };
      },
      async run() {
        db.sqlCalls.push({ method: "run", sql, values: this.values });
        return { meta: { changes: 1 } };
      }
    };
    return statement;
  }
  async batch(statements) {
    this.batchCalls.push(statements.map(s => ({ sql: s.sql, values: s.values })));
    return statements.map((_, index) => ({ meta: { changes: index === 0 ? this.batchChanges : 1 } }));
  }
}

const envFor = (DB, groups = []) => ({
  DB,
  AUTH_ACCESS_TEAM_DOMAIN: "https://sports-one-test.cloudflareaccess.com",
  AUTH_ACCESS_AUD: "sports-one-test-audience",
  AUTH_ACCESS_ROLE_REVIEW_GROUP_ID: "review-group",
  AUTH_ACCESS_ROLE_GRANT_GROUP_ID: "grant-group",
  AUTH_ACCESS_ROLE_REVOKE_GROUP_ID: "revoke-group"
});

globalThis.fetch = async url => {
  assert.equal(String(url), "https://sports-one-test.cloudflareaccess.com/cdn-cgi/access/certs");
  return new Response(JSON.stringify({ keys: [publicJwk] }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};

let passed = 0;
async function check(name, fn) {
  await fn();
  passed += 1;
  process.stdout.write("PASS " + name + "\n");
}
async function call(path, { token, method = "GET", body, contentType = "application/json", DB = new TestD1(), groups = [] } = {}) {
  const headers = {};
  if (token) headers["Cf-Access-Jwt-Assertion"] = token;
  if (body !== undefined) {
    headers["Content-Type"] = contentType;
  }
  const request = new Request("https://sports-one.test" + path, {
    method,
    headers,
    body: body === undefined ? undefined : (typeof body === "string" ? body : JSON.stringify(body))
  });
  const response = await worker.fetch(request, envFor(DB, groups), { waitUntil() {} });
  return { response, payload: await response.json(), DB };
}

const reviewerToken = await makeToken(["review-group"]);
const grantToken = await makeToken(["review-group", "grant-group"]);
const fullPrivilegeToken = await makeToken(["review-group", "grant-group", "revoke-group"]);
const noGroupsToken = await makeToken([]);

await check("unauthenticated reviewer queue is rejected", async () => {
  const result = await call("/api/admin/role-requests");
  assert.equal(result.response.status, 401);
});
await check("malformed JSON decision is rejected before any D1 batch", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/role-requests/123e4567-e89b-42d3-a456-426614174000/review", {
    token: reviewerToken, method: "POST", body: "{", DB
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});
await check("unsupported content type is rejected", async () => {
  const result = await call("/api/admin/role-requests/123e4567-e89b-42d3-a456-426614174000/review", {
    token: reviewerToken, method: "POST", body: "{}", contentType: "text/plain"
  });
  assert.equal(result.response.status, 415);
});
await check("review queue is served through the real Worker route", async () => {
  const result = await call("/api/admin/role-requests?status=pending", { token: reviewerToken });
  assert.equal(result.response.status, 200);
  assert.deepEqual(result.payload, { requests: [] });
});
await check("reviewer without grant capability cannot approve", async () => {
  const DB = new TestD1({ batchChanges: 0 });
  const result = await call("/api/admin/role-requests/123e4567-e89b-42d3-a456-426614174000/review", {
    token: reviewerToken, method: "POST", body: { decision: "approved" }, DB
  });
  assert.equal(result.response.status, 409);
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 4);
  assert.match(DB.batchCalls[0][0].sql, /status = 'pending'/);
  assert.match(DB.batchCalls[0][0].sql, /protected_role\.role_key IN \('platform_admin','super_admin'\)/);
  assert.match(DB.batchCalls[0][0].sql, /approval_org\.status = 'verified'/);
  assert.match(DB.batchCalls[0][0].sql, /delegated_org\.status = 'verified'/);
  assert.match(DB.batchCalls[0][1].sql, /protected_role\.role_key IN \('platform_admin','super_admin'\)/);
  assert.match(DB.batchCalls[0][3].sql, /security_audit_events/);
});
await check("reviewer with separate grant group can complete approval transaction", async () => {
  const DB = new TestD1({ batchChanges: 1 });
  const result = await call("/api/admin/role-requests/123e4567-e89b-42d3-a456-426614174000/review", {
    token: grantToken, method: "POST", body: { decision: "approved", reviewerNote: "Verified" }, DB
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.payload.roleGranted, true);
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 4);
  assert.match(DB.batchCalls[0][1].sql, /INSERT OR IGNORE INTO user_role_assignments/);
  assert.match(DB.batchCalls[0][1].sql, /approval_org\.status = 'verified'/);
  assert.match(DB.batchCalls[0][2].sql, /INSERT INTO role_assignment_scopes/);
  assert.match(DB.batchCalls[0][3].sql, /security_audit_events/);
  assert.ok(DB.batchCalls[0][3].values.includes("role.request.approved"));
});
await check("rejection records decision and audit in one D1 batch", async () => {
  const DB = new TestD1({ batchChanges: 1 });
  const result = await call("/api/admin/role-requests/123e4567-e89b-42d3-a456-426614174000/review", {
    token: reviewerToken, method: "POST", body: { decision: "rejected" }, DB
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.payload.status, "rejected");
  assert.equal(DB.batchCalls[0].length, 2);
  assert.match(DB.batchCalls[0][1].sql, /security_audit_events/);
});
await check("invalid queue status is rejected", async () => {
  const result = await call("/api/admin/role-requests?status=all", { token: reviewerToken });
  assert.equal(result.response.status, 400);
});
await check("invalid signed-in identity without reviewer capability sees no global requests", async () => {
  const result = await call("/api/admin/role-requests?status=pending", { token: noGroupsToken });
  assert.equal(result.response.status, 200);
  assert.deepEqual(result.payload, { requests: [] });
});


await check("reviewer cannot revoke their own role assignment", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/role-assignments/revoke", {
    token: grantToken, method: "POST",
    body: { targetUserId: "reviewer-1", roleKey: "coach", scopeType: "global", scopeId: "" }, DB
  });
  assert.equal(result.response.status, 403);
  assert.equal(DB.batchCalls.length, 0);
});
await check("privileged platform role revocation is blocked from normal workflow", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/role-assignments/revoke", {
    token: grantToken, method: "POST",
    body: { targetUserId: "athlete-2", roleKey: "super_admin", scopeType: "global", scopeId: "" }, DB
  });
  assert.equal(result.response.status, 403);
  assert.equal(DB.batchCalls.length, 0);
});
await check("delegated role revocation requires a verified organization", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/role-assignments/revoke", {
    token: fullPrivilegeToken, method: "POST",
    body: { targetUserId: "athlete-2", roleKey: "coach", scopeType: "organization", scopeId: "org-1" }, DB
  });
  assert.equal(result.response.status, 200);
  assert.match(DB.batchCalls[0][0].sql, /JOIN organizations delegated_org ON delegated_org.id = delegation.organization_id AND delegated_org.status = 'verified'/);
});
await check("organization reviewer cannot delegate to themselves", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/organizations/org-1/role-reviewers", {
    token: grantToken, method: "POST",
    body: { reviewerUserId: "reviewer-1", canReview: true, canGrant: false, canRevoke: false }, DB
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});
await check("delegation cannot grant without review permission", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/organizations/org-1/role-reviewers", {
    token: grantToken, method: "POST",
    body: { reviewerUserId: "reviewer-2", canReview: false, canGrant: true, canRevoke: false }, DB
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});
await check("owner can deactivate an organization delegation while the organization is unverified", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/organizations/org-1/role-reviewers", {
    token: grantToken, method: "POST",
    body: { reviewerUserId: "reviewer-2", canReview: false, canGrant: false, canRevoke: false, active: false }, DB
  });
  assert.equal(result.response.status, 200);
  assert.equal(DB.sqlCalls.length, 4);
  assert.equal(DB.sqlCalls[2].values[2], 0);
  assert.match(DB.sqlCalls[2].sql, /\? = 0 OR organization\.status = 'verified'/);
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0][0].values[12], 0);
  assert.match(DB.batchCalls[0][0].sql, /\? = 0 OR organization\.status = 'verified'/);
  assert.ok(DB.batchCalls[0][1].sql.includes("security_audit_events"));
});
await check("expired organization delegation is rejected before database writes", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/organizations/org-1/role-reviewers", {
    token: grantToken, method: "POST",
    body: { reviewerUserId: "reviewer-2", canReview: true, canGrant: false, canRevoke: false, expiresAt: "2000-01-01T00:00:00.000Z" }, DB
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});

process.stdout.write("\n" + passed + " Worker HTTP contract tests passed (D1 is a deterministic test double).\n");
