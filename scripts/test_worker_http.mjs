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
  constructor({ batchChanges = 1, sourceRights = "approved", registeredBy = "creator-1", mergeSubmittedBy = "submitter-1" } = {}) {
    this.batchChanges = batchChanges;
    this.sourceRights = sourceRights;
    this.registeredBy = registeredBy;
    this.mergeSubmittedBy = mergeSubmittedBy;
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
        if (sql.includes("FROM sports_entity_merge_reviews review LEFT JOIN security_audit_events")) return { merge_review_id: "123e4567-e89b-42d3-a456-426614174001", submitted_by: db.mergeSubmittedBy };
        if (sql.includes("FROM sports_source_records record JOIN sports_data_sources source ON source.source_id = record.source_id WHERE record.source_record_id")) return { source_record_id: "123e4567-e89b-42d3-a456-426614174002", entity_id: "123e4567-e89b-42d3-a456-426614174003", verification_state: "source_recorded_unverified", rights_status: db.sourceRights };
        if (sql.includes("FROM sports_source_records WHERE source_record_id = ? AND entity_id IN")) return { source_record_id: "123e4567-e89b-42d3-a456-426614174002" };
        if (sql.includes("FROM sports_entity_merge_reviews WHERE status = 'pending'")) return null;
        if (sql.includes("FROM sports_data_sources source LEFT JOIN security_audit_events")) return { source_id: "123e4567-e89b-42d3-a456-426614174000", rights_status: db.sourceRights, registered_by: db.registeredBy };
        if (sql.includes("FROM sports_data_sources WHERE source_id = ?")) return { source_id: "123e4567-e89b-42d3-a456-426614174000", rights_status: db.sourceRights, source_url: "https://sport.example.au/source" };
        if (sql.includes("FROM sports_data_sources WHERE lower(source_name)")) return null;
        return null;
      },
      async all() {
        db.sqlCalls.push({ method: "all", sql, values: this.values });
        if (sql.includes("FROM sports_data_sources source WHERE source.rights_status = ?")) return { results: [{
          source_id: "123e4567-e89b-42d3-a456-426614174000",
          source_name: "Australian Sport Directory",
          source_type: "government",
          source_url: "https://sport.example.au/source",
          rights_status: this.values[0],
          notes: "Official public register",
          created_at: "2026-01-01T00:00:00.000Z",
          updated_at: "2026-01-02T00:00:00.000Z",
          review_count: 0,
          latest_review_decision: null,
          latest_review_notes: null,
          latest_reviewed_at: null
        }] };
        if (sql.includes("FROM sports_entities WHERE entity_id IN")) return { results: [
          { entity_id: "123e4567-e89b-42d3-a456-426614174003", entity_type: "club", country_code: "AU", lifecycle_status: "provisional" },
          { entity_id: "123e4567-e89b-42d3-a456-426614174004", entity_type: "club", country_code: "AU", lifecycle_status: "provisional" }
        ] };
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
  AUTH_ACCESS_ROLE_REVOKE_GROUP_ID: "revoke-group",
  AUTH_ACCESS_DATA_STEWARD_GROUP_ID: "data-steward-group",
  AUTH_ACCESS_DATA_IMPORT_GROUP_ID: "data-import-group",
  AUTH_ACCESS_DATA_RIGHTS_REVIEW_GROUP_ID: "data-rights-review-group",
  AUTH_ACCESS_DATA_VERIFY_GROUP_ID: "data-verify-group",
  AUTH_ACCESS_DATA_MERGE_REVIEW_GROUP_ID: "data-merge-review-group",
  ALLOWED_ORIGINS: "http://localhost:8000"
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
async function call(path, { token, method = "GET", body, contentType = "application/json", DB = new TestD1(), groups = [], origin } = {}) {
  const headers = {};
  if (token) headers["Cf-Access-Jwt-Assertion"] = token;
  if (origin) headers.Origin = origin;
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
const dataStewardToken = await makeToken(["data-steward-group"]);
const dataImportToken = await makeToken(["data-steward-group", "data-import-group"]);
const dataRightsReviewerToken = await makeToken(["data-steward-group", "data-rights-review-group"]);
const dataVerifyToken = await makeToken(["data-steward-group", "data-verify-group"]);
const dataMergeReviewToken = await makeToken(["data-steward-group", "data-merge-review-group"]);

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


await check("sports data quality metrics require a signed-in data steward", async () => {
  const denied = await call("/api/admin/sports-data/quality", { token: noGroupsToken });
  assert.equal(denied.response.status, 403);
  const allowed = await call("/api/admin/sports-data/quality", { token: dataStewardToken });
  assert.equal(allowed.response.status, 200);
  assert.equal(allowed.payload.quality.discoveryCountry, "AU");
  assert.equal(allowed.payload.quality.importPolicy, "approved_source_rights_required");
});
await check("source registration requires a trusted origin and cannot self-approve rights", async () => {
  const missingOrigin = await call("/api/admin/sports-data/sources", {
    token: dataStewardToken, method: "POST",
    body: { sourceName: "Example State Sport Body", sourceType: "government", sourceUrl: "https://sport.example.au" }
  });
  assert.equal(missingOrigin.response.status, 403);
  const selfApproved = await call("/api/admin/sports-data/sources", {
    token: dataStewardToken, method: "POST", origin: "http://localhost:8000",
    body: { sourceName: "Example State Sport Body", sourceType: "government", sourceUrl: "https://sport.example.au", rightsStatus: "approved" }
  });
  assert.equal(selfApproved.response.status, 400);
});
await check("data steward can register a source only in rights-review pending state", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/sources", {
    token: dataStewardToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { sourceName: "Example State Sport Body", sourceType: "government", sourceUrl: "https://sport.example.au", notes: "Awaiting licence review" }
  });
  assert.equal(result.response.status, 201);
  assert.equal(result.payload.source.rightsStatus, "review_pending");
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 2);
  assert.match(DB.batchCalls[0][0].sql, /rights_status/);
  assert.match(DB.batchCalls[0][1].sql, /security_audit_events/);
});
await check("entity import requires separate import group and approved source rights", async () => {
  const noImport = await call("/api/admin/sports-data/entities", {
    token: dataStewardToken, method: "POST", origin: "http://localhost:8000",
    body: { entityType: "club", canonicalName: "Example Cricket Club", countryCode: "AU", sourceId: "123e4567-e89b-42d3-a456-426614174000" }
  });
  assert.equal(noImport.response.status, 403);
  const rightsPending = await call("/api/admin/sports-data/entities", {
    token: dataImportToken, method: "POST", origin: "http://localhost:8000", DB: new TestD1({ sourceRights: "review_pending" }),
    body: { entityType: "club", canonicalName: "Example Cricket Club", countryCode: "AU", sourceId: "123e4567-e89b-42d3-a456-426614174000" }
  });
  assert.equal(rightsPending.response.status, 403);
});
await check("approved-source entity provisioning is AU-only and creates provisional audited records", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/entities", {
    token: dataImportToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { entityType: "club", canonicalName: "Example Cricket Club", countryCode: "AU", sourceId: "123e4567-e89b-42d3-a456-426614174000", externalId: "example-01", observedAt: "2026-12-22T00:00:00.000Z" }
  });
  assert.equal(result.response.status, 201);
  assert.equal(result.payload.entity.lifecycleStatus, "provisional");
  assert.equal(result.payload.entity.countryCode, "AU");
  assert.equal(result.payload.sourceRecord.verificationState, "source_recorded_unverified");
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 3);
  assert.match(DB.batchCalls[0][0].sql, /INSERT INTO sports_entities/);
  assert.match(DB.batchCalls[0][1].sql, /INSERT INTO sports_source_records/);
  assert.match(DB.batchCalls[0][2].sql, /security_audit_events/);
});
await check("entity provisioning rejects non-Australian records before database writes", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/entities", {
    token: dataImportToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { entityType: "club", canonicalName: "Example Cricket Club", countryCode: "NZ", sourceId: "123e4567-e89b-42d3-a456-426614174000" }
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});


await check("source registrant cannot approve their own source rights", async () => {
  const DB = new TestD1({ registeredBy: "reviewer-1" });
  const result = await call("/api/admin/sports-data/sources/123e4567-e89b-42d3-a456-426614174000/rights-review", {
    token: dataRightsReviewerToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "approved", notes: "Self review attempt" }
  });
  assert.equal(result.response.status, 403);
  assert.equal(DB.batchCalls.length, 0);
});
await check("source-rights queue requires the independent rights reviewer group", async () => {
  const denied = await call("/api/admin/sports-data/source-rights-queue", { token: dataStewardToken });
  assert.equal(denied.response.status, 403);
  const DB = new TestD1();
  const allowed = await call("/api/admin/sports-data/source-rights-queue?status=review_pending", { token: dataRightsReviewerToken, DB });
  assert.equal(allowed.response.status, 200);
  assert.equal(allowed.payload.status, "review_pending");
  assert.equal(allowed.payload.countryCode, "AU");
  assert.equal(allowed.payload.limit, 100);
  assert.equal(allowed.payload.sources.length, 1);
  assert.equal(allowed.payload.sources[0].rights_status, "review_pending");
  assert.equal(DB.sqlCalls.some(x => x.sql.includes("sports_data_source_rights_reviews")), true);
});
await check("source-rights queue rejects unsupported status filters", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/source-rights-queue?status=anything", { token: dataRightsReviewerToken, DB });
  assert.equal(result.response.status, 400);
  assert.equal(DB.sqlCalls.some(x => x.method === "all"), false);
});

await check("source rights approval requires a separate reviewer group", async () => {
  const result = await call("/api/admin/sports-data/sources/123e4567-e89b-42d3-a456-426614174000/rights-review", {
    token: dataStewardToken, method: "POST", origin: "http://localhost:8000",
    body: { decision: "approved" }
  });
  assert.equal(result.response.status, 403);
});
await check("independent rights reviewer records approval and audit in one D1 batch", async () => {
  const DB = new TestD1({ registeredBy: "source-creator-user" });
  const result = await call("/api/admin/sports-data/sources/123e4567-e89b-42d3-a456-426614174000/rights-review", {
    token: dataRightsReviewerToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "approved", notes: "Official licence reviewed" }
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.payload.rightsStatus, "approved");
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 3);
  assert.match(DB.batchCalls[0][0].sql, /sports_data_source_rights_reviews/);
  assert.match(DB.batchCalls[0][0].sql, /registration\.actor_user_id <> \?/);
  assert.match(DB.batchCalls[0][1].sql, /UPDATE sports_data_sources SET rights_status/);
  assert.match(DB.batchCalls[0][2].sql, /security_audit_events/);
});
await check("source rights reviewer cannot submit an unsupported decision", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/sources/123e4567-e89b-42d3-a456-426614174000/rights-review", {
    token: dataRightsReviewerToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "maybe" }
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});


await check("sports data verification queue requires a dedicated verifier group", async () => {
  const denied = await call("/api/admin/sports-data/verification-queue", { token: dataStewardToken });
  assert.equal(denied.response.status, 403);
  const allowed = await call("/api/admin/sports-data/verification-queue?state=source_recorded_unverified", { token: dataVerifyToken });
  assert.equal(allowed.response.status, 200);
  assert.deepEqual(allowed.payload.records, []);
  assert.equal(allowed.payload.countryCode, "AU");
});
await check("verified source record requires approved rights and field-level evidence", async () => {
  const DB = new TestD1({ sourceRights: "review_pending" });
  const denied = await call("/api/admin/sports-data/source-records/123e4567-e89b-42d3-a456-426614174002/verification", {
    token: dataVerifyToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "verified", note: "Checked against official source", confidenceScore: 0.98, fieldEvidence: [{ fieldKey: "canonical_name", evidenceNote: "Name matches the official source" }] }
  });
  assert.equal(denied.response.status, 403);
  assert.equal(DB.batchCalls.length, 0);
});
await check("verified source record writes checked timestamp, field evidence and audit", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/source-records/123e4567-e89b-42d3-a456-426614174002/verification", {
    token: dataVerifyToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "verified", note: "Checked against official source", confidenceScore: 0.98, fieldEvidence: [{ fieldKey: "canonical_name", evidenceNote: "Name matches the official source" }] }
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.payload.verificationState, "verified");
  assert.equal(result.payload.fieldEvidenceCount, 1);
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 3);
  assert.match(DB.batchCalls[0][0].sql, /UPDATE sports_source_records SET verification_state/);
  assert.match(DB.batchCalls[0][1].sql, /INSERT INTO sports_entity_field_evidence/);
  assert.match(DB.batchCalls[0][2].sql, /security_audit_events/);
});
await check("verification cannot mark a record verified without field evidence", async () => {
  const DB = new TestD1();
  const result = await call("/api/admin/sports-data/source-records/123e4567-e89b-42d3-a456-426614174002/verification", {
    token: dataVerifyToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "verified", note: "Checked official source", confidenceScore: 0.9, fieldEvidence: [] }
  });
  assert.equal(result.response.status, 400);
  assert.equal(DB.batchCalls.length, 0);
});
await check("duplicate candidate submission requires import privilege and AU same-type entities", async () => {
  const denied = await call("/api/admin/sports-data/merge-reviews", {
    token: dataStewardToken, method: "POST", origin: "http://localhost:8000",
    body: { candidateEntityId: "123e4567-e89b-42d3-a456-426614174003", survivorEntityId: "123e4567-e89b-42d3-a456-426614174004", reason: "Possible duplicate club" }
  });
  assert.equal(denied.response.status, 403);
  const DB = new TestD1();
  const created = await call("/api/admin/sports-data/merge-reviews", {
    token: dataImportToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { candidateEntityId: "123e4567-e89b-42d3-a456-426614174003", survivorEntityId: "123e4567-e89b-42d3-a456-426614174004", reason: "Possible duplicate club" }
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.destructiveMerge, false);
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 2);
  assert.match(DB.batchCalls[0][0].sql, /INSERT INTO sports_entity_merge_reviews/);
  assert.match(DB.batchCalls[0][1].sql, /security_audit_events/);
});
await check("duplicate review queue and decision require independent reviewer group", async () => {
  const denied = await call("/api/admin/sports-data/merge-reviews?status=pending", { token: dataStewardToken });
  assert.equal(denied.response.status, 403);
  const allowed = await call("/api/admin/sports-data/merge-reviews?status=pending", { token: dataMergeReviewToken });
  assert.equal(allowed.response.status, 200);
  assert.equal(allowed.payload.destructiveMerge, false);
});
await check("duplicate candidate submitter cannot review their own candidate", async () => {
  const DB = new TestD1({ mergeSubmittedBy: "reviewer-1" });
  const result = await call("/api/admin/sports-data/merge-reviews/123e4567-e89b-42d3-a456-426614174001/decision", {
    token: dataMergeReviewToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "approved", reason: "Reviewed evidence" }
  });
  assert.equal(result.response.status, 403);
  assert.equal(DB.batchCalls.length, 0);
});
await check("independent duplicate decision records approval without merging entities", async () => {
  const DB = new TestD1({ mergeSubmittedBy: "different-user" });
  const result = await call("/api/admin/sports-data/merge-reviews/123e4567-e89b-42d3-a456-426614174001/decision", {
    token: dataMergeReviewToken, method: "POST", origin: "http://localhost:8000", DB,
    body: { decision: "approved", reason: "Same official registration identity" }
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.payload.status, "approved");
  assert.equal(result.payload.destructiveMerge, false);
  assert.equal(DB.batchCalls.length, 1);
  assert.equal(DB.batchCalls[0].length, 2);
  assert.match(DB.batchCalls[0][0].sql, /UPDATE sports_entity_merge_reviews SET status/);
  assert.match(DB.batchCalls[0][1].sql, /security_audit_events/);
  assert.equal(DB.batchCalls[0].some(item => /DELETE FROM sports_entities|UPDATE sports_entities SET/.test(item.sql)), false);
});

process.stdout.write("\n" + passed + " Worker HTTP contract tests passed (D1 is a deterministic test double).\n");
