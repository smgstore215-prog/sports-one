#!/usr/bin/env node
/**
 * Read-only quality audit for the Australia clubs directory.
 * Missing contact fields are reported, not treated as invalid: many community
 * organisations publish only one contact channel. This script never edits data.
 */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(__dirname, "..", "clubs.html");
const html = fs.readFileSync(file, "utf8");
const marker = "const listings=";
const start = html.indexOf(marker);
if (start < 0) throw new Error("Could not find the clubs listings array.");
const arrayStart = html.indexOf("[", start + marker.length - 1);
const arrayEnd = html.indexOf("\n];", arrayStart);
if (arrayStart < 0 || arrayEnd < 0) throw new Error("Could not locate the complete listings array.");

const jsonOutput = process.argv.includes("--json");
const listings = vm.runInNewContext("(" + html.slice(arrayStart, arrayEnd + 2) + ")", { URL });
if (!Array.isArray(listings) || listings.length === 0) throw new Error("Listings array is empty or invalid.");

const required = ["name", "type", "sport", "area", "summary"];
const allowedTypes = new Set(["Club / association", "Academy / coaching", "Training / facility", "Governing body"]);
const normalise = value => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const problems = [];
const warnings = [];
const missing = { phone: 0, email: 0, url: 0, address: 0, region: 0, source: 0 };
const duplicates = new Map();
const stateCoverage = Object.create(null);
const recordQuality = [];
const regionCoverage = Object.create(null);
const statePattern = /\b(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b/i;
const regionStateMap = {
  "Sydney Metro": "NSW",
  "Melbourne Metro": "VIC",
  "Ballarat & Central Highlands": "VIC",
  "Greater Geelong & Bellarine": "VIC",
  "Gippsland & Latrobe Valley": "VIC",
  "Bendigo & Loddon Mallee": "VIC",
  "Brisbane Metro": "QLD",
  "Moreton Bay": "QLD",
  "Gold Coast": "QLD",
  "Sunshine Coast": "QLD",
  "Adelaide Metro": "SA",
  "Perth Metro": "WA",
  "Tasmania North West": "TAS",
  "Sorell & East Coast": "TAS",
  "Launceston & Tamar": "TAS",
  "Hobart Metro": "TAS",
  "ACT": "ACT",
  "Northern Territory": "NT"
};

for (let index = 0; index < listings.length; index++) {
  const item = listings[index];
  const label = item && item.name ? String(item.name) : "Unnamed listing #" + (index + 1);
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    problems.push(label + ": listing is not an object");
    continue;
  }
  for (const field of required) {
    if (typeof item[field] !== "string" || !item[field].trim()) warnings.push(label + ": missing required " + field);
  }
  if (item.type && !allowedTypes.has(item.type)) problems.push(label + ": unknown organisation type " + item.type);
  for (const field of Object.keys(missing)) if (!String(item[field] || "").trim()) missing[field]++;
  const region = String(item.region || "").trim() || "Region not specified";
  regionCoverage[region] = (regionCoverage[region] || 0) + 1;
  const addressText = String(item.address || "");
  const stateMatch = addressText.match(statePattern);
  const state = stateMatch ? stateMatch[1].toUpperCase() : (regionStateMap[region] || "State not confirmed");
  stateCoverage[state] = (stateCoverage[state] || 0) + 1;
  const checkedAt = String(item.source_checked_at || item.checked_at || "").trim() || null;
  const sourceName = String(item.source_organisation || item.source_name || "").trim() || null;
  const confidenceRaw = item.source_confidence;
  const confidenceScore = confidenceRaw !== undefined && confidenceRaw !== null && String(confidenceRaw).trim() !== "" && Number.isFinite(Number(confidenceRaw)) ? Number(confidenceRaw) : null;
  const fieldEvidence = item.field_evidence && typeof item.field_evidence === "object" && !Array.isArray(item.field_evidence) ? item.field_evidence : {};
  recordQuality.push({
    name: label,
    sport: String(item.sport || "").trim(),
    organisation_type: String(item.type || "").trim(),
    area: String(item.area || "").trim(),
    region,
    state_or_territory: state,
    source_evidence: {
      source_name: sourceName,
      source_url: String(item.source || "").trim() || null,
      observed_at: String(item.source_observed_at || item.observed_at || "").trim() || null,
      checked_at: checkedAt,
      rights_status: String(item.source_rights_status || "unknown").trim(),
      confidence_score: confidenceScore,
      freshness_state: checkedAt ? "checked_date_recorded" : "not_assessed",
      field_evidence: fieldEvidence
    },
    field_presence: Object.fromEntries(Object.keys(missing).map(field => [field, Boolean(String(item[field] || "").trim())])),
    verification_state: item.source ? "source_recorded_unverified" : "source_missing"
  });

  for (const field of ["url", "source"]) {
    if (item[field]) {
      try {
        const parsed = new URL(item[field]);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("unsupported protocol");
      } catch {
        problems.push(label + ": invalid " + field + " URL");
      }
    }
  }
  if (item.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email.trim())) {
    warnings.push(label + ": malformed email value");
  }
  if (item.phone && !/^[+()0-9 .\/-]{6,}$/.test(item.phone.trim())) {
    warnings.push(label + ": suspicious phone value");
  }
  const key = [normalise(item.name), normalise(item.sport), normalise(item.area), normalise(item.region)].join("|");
  if (key.replace(/\|/g, "")) {
    if (!duplicates.has(key)) duplicates.set(key, []);
    duplicates.get(key).push(label);
  }
}

const duplicateGroups = [...duplicates.values()].filter(group => group.length > 1);
const provenanceCoverage = {
  source_name_present: recordQuality.filter(record => record.source_evidence.source_name).length,
  source_url_present: recordQuality.filter(record => record.source_evidence.source_url).length,
  checked_at_present: recordQuality.filter(record => record.source_evidence.checked_at).length,
  known_rights_status: recordQuality.filter(record => record.source_evidence.rights_status !== "unknown").length,
  field_evidence_recorded: recordQuality.filter(record => Object.keys(record.source_evidence.field_evidence).length > 0).length,
  verification_state_counts: Object.fromEntries([...new Set(recordQuality.map(record => record.verification_state))].map(state => [state, recordQuality.filter(record => record.verification_state === state).length]))
};
const report = {
  schema_version: "1.1.0",
  report_type: "sports_one_australia_club_directory_quality",
  record_count: listings.length,
  summary: { missing_fields: missing, state_territory_coverage_unverified: stateCoverage, region_coverage: regionCoverage, provenance_coverage: provenanceCoverage, potential_duplicate_groups: duplicateGroups.length, warning_count: warnings.length + duplicateGroups.length, structural_problem_count: problems.length },
  records: recordQuality,
  duplicate_groups: duplicateGroups.map(group => [...new Set(group)]),
  warnings,
  structural_problems: problems,
};
if (jsonOutput) {
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
} else {
  console.log("SPORTS ONE Australia directory quality audit");
  console.log("Listings:", listings.length);
  console.log("Missing contact/location metadata:", JSON.stringify(missing));
  console.log("State/territory coverage (address match or mapped region; not independently verified):", JSON.stringify(stateCoverage));
  console.log("Region coverage:", JSON.stringify(regionCoverage));
  console.log("Potential exact duplicates:", duplicateGroups.length);
  for (const group of duplicateGroups.slice(0, 20)) console.log("  DUPLICATE:", [...new Set(group)].join(" / "));
  console.log("Data-quality warnings:", warnings.length + duplicateGroups.length);
  for (const warning of warnings.slice(0, 40)) console.log("  REVIEW:", warning);
  console.log("Structural validation problems:", problems.length);
  for (const problem of problems.slice(0, 40)) console.log("  CHECK:", problem);
}
if (problems.length) process.exitCode = 1;
