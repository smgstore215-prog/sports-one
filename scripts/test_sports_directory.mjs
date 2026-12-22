import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const html = fs.readFileSync(path.join(root, "sports.html"), "utf8");

const groupsMatch = html.match(/const groups=\[([\s\S]*?)\n\];/);
assert.ok(groupsMatch, "sports.html must define the searchable sports groups");

const groupSource = groupsMatch[1];
const groupKeys = [...groupSource.matchAll(/\{name:"([^"]+)",key:"([^"]+)",items:\[/g)]
  .map((match) => ({ name: match[1], key: match[2] }));
const sportNames = [...groupSource.matchAll(/\["[^"]*","([^"]+)"/g)]
  .map((match) => match[1]);

assert.equal(groupKeys.length, 10, "Expected all ten Australia sports directory groups");
assert.ok(sportNames.length >= 140, `Expected at least 140 searchable sport entries; found ${sportNames.length}`);
assert.equal(new Set(sportNames).size, sportNames.length, "Sport entry labels must be unique; use aliases instead of duplicate cards");

const expectedKeys = [
  "team", "racquet", "aquatic", "endurance", "combat",
  "gymnastics", "equestrian", "motor", "adaptive", "digital",
];
assert.deepEqual(groupKeys.map((group) => group.key), expectedKeys, "All sport domains must remain in the directory");

for (const group of groupKeys) {
  assert.match(
    html,
    new RegExp(`data-group=["']${group.key}["']`),
    `Missing category filter for ${group.name}`,
  );
}

assert.match(html, /DISCOVER SPORTS IN[\s\S]*?AUSTRALIA/, "Discover Sports must remain Australia-first");
assert.match(html, /Find your sport in Australia\./, "Australia-first hero copy must remain visible");
assert.match(html, /const suggestions=\s*\{\s*Australia:/, "Regional suggestions must be Australia-only");
assert.doesNotMatch(html, /suggestions\s*=\s*\{[^}]*\b(?:New Zealand|United States|United Kingdom|Canada):/s, "Do not add other-country Discover Sports suggestions before Australia is complete");

const linkTargets = [...groupSource.matchAll(/\["[^"]*","[^"]+","([^"]+\.html)",true\]/g)]
  .map((match) => match[1]);
for (const target of linkTargets) {
  assert.ok(fs.existsSync(path.join(root, target)), `Sports directory links to missing hub: ${target}`);
}

console.log(`Sports directory audit passed: ${sportNames.length} unique entries across ${groupKeys.length} categories; Australia-first guard passed.`);


const homepage = fs.readFileSync(path.join(root, "index.html"), "utf8");
const countryBar = homepage.match(/<section class="country-bar"[\\s\\S]*?<\\/section>/);
assert.ok(countryBar, "Homepage must display the current Discover Sports country");
assert.match(countryBar[0], /AUSTRALIA/i, "Homepage discovery country must remain Australia");
assert.match(countryBar[0], /other countries remain unavailable/i, "Other countries must remain explicitly locked during the Australia-only discovery phase");
assert.doesNotMatch(countryBar[0], /<select\\b|<option\\b/i, "Do not expose a country selector before Australian discovery is accepted");
