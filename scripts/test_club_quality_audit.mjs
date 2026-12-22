import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const run = spawnSync(process.execPath, [path.join(root, "scripts/audit_clubs_directory.mjs"), "--json"], { cwd: root, encoding: "utf8" });
assert.equal(run.status, 0, run.stderr || "Club quality audit must pass structural checks.");
const report = JSON.parse(run.stdout);
assert.equal(report.schema_version, "1.0.0");
assert.equal(report.report_type, "sports_one_australia_club_directory_quality");
assert.ok(report.record_count > 0);
assert.equal(report.records.length, report.record_count);
assert.ok(report.summary.missing_fields && typeof report.summary.missing_fields === "object");
assert.ok(report.summary.state_territory_coverage_unverified);
assert.ok(Array.isArray(report.duplicate_groups));
assert.ok(Array.isArray(report.warnings));
assert.ok(Array.isArray(report.structural_problems));
for (const record of report.records) {
  assert.ok(record.name);
  assert.ok(record.field_presence && typeof record.field_presence === "object");
  assert.ok(["source_recorded_unverified", "source_missing"].includes(record.verification_state));
}
console.log("Club quality JSON contract passed: " + report.record_count + " records; " + report.summary.structural_problem_count + " structural problems.");
