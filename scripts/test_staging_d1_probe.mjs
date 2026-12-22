#!/usr/bin/env node
/** Contract tests for the isolated staging D1 probe Worker (not real D1). */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../backend/staging-d1-test-worker.js", import.meta.url), "utf8");
const worker = (await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"))).default;

class ProbeD1 {
  constructor() { this.rows = new Map(); this.batchCalls = 0; }
  prepare(sql) {
    const db = this;
    let values = [];
    return {
      bind(...args) { values = args; return this; },
      async first() {
        const rows = [...db.rows.values()].filter(row => row.runId === values[0]);
        return { count: rows.length };
      },
      async run() {
        for (const [key, row] of db.rows) if (row.runId === values[0]) db.rows.delete(key);
        return { meta: { changes: 1 } };
      },
      sql,
      get values() { return values; }
    };
  }
  async batch(statements) {
    this.batchCalls += 1;
    const before = new Map(this.rows);
    try {
      for (const statement of statements) {
        const runId = statement.values[0];
        const sequenceNo = Number(statement.sql.match(/VALUES \(\?, (\d+)/)?.[1]);
        const key = runId + ":" + sequenceNo;
        if (this.rows.has(key)) throw new Error("UNIQUE constraint failed");
        this.rows.set(key, { runId, sequenceNo });
      }
      return statements.map(() => ({ meta: { changes: 1 } }));
    } catch (error) {
      this.rows = before;
      throw error;
    }
  }
}

const token = "test-only-secret-with-at-least-32-characters";
const env = { DB: new ProbeD1(), STAGING_D1_TEST_ENABLED: "true", STAGING_D1_TEST_TOKEN: token };
const call = (overrides = {}) => worker.fetch(new Request("https://probe.example/__staging/d1-transaction-probe", {
  method: "POST",
  headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
  body: JSON.stringify({ confirm: "SPORTS-ONE-STAGING-ONLY" }),
  ...overrides
}), env);

let res = await call({ headers: { "Content-Type": "application/json" } });
assert.equal(res.status, 404, "missing bearer token must be hidden");
res = await worker.fetch(new Request("https://probe.example/__staging/d1-transaction-probe", { method: "GET" }), env);
assert.equal(res.status, 405, "non-POST method must be rejected");
res = await worker.fetch(new Request("https://probe.example/__staging/d1-transaction-probe", {
  method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: "{}"
}), env);
assert.equal(res.status, 400, "explicit staging confirmation is required");
const disabled = { ...env, STAGING_D1_TEST_ENABLED: "false" };
res = await worker.fetch(new Request("https://probe.example/__staging/d1-transaction-probe", {
  method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
  body: JSON.stringify({ confirm: "SPORTS-ONE-STAGING-ONLY" })
}), disabled);
assert.equal(res.status, 404, "probe must remain disabled unless explicitly enabled");
res = await call();
const payload = await res.json();
assert.equal(res.status, 200);
assert.equal(payload.passed, true);
assert.equal(payload.rollbackAtomic, true);
assert.equal(payload.successfulBatchRows, 2);
assert.equal(payload.cleanedUp, true);
assert.equal(env.DB.rows.size, 0, "probe must clean up its test rows");
console.log("5 staging D1 probe Worker contract tests passed (D1 is a deterministic test double).");
