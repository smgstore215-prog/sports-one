import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../assets/js/smart-updates.js", import.meta.url), "utf8");
const listeners = new Map();
const timers = new Map();
let timerId = 0;
let calls = 0;
let updates = 0;
let statuses = [];
const doc = {
  visibilityState: "visible",
  addEventListener: (name, fn) => listeners.set("doc:" + name, fn),
  removeEventListener: (name) => listeners.delete("doc:" + name)
};
const win = {
  document: doc,
  navigator: { onLine: true },
  Headers,
  CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
  dispatchEvent: () => true,
  addEventListener: (name, fn) => listeners.set("win:" + name, fn),
  removeEventListener: (name) => listeners.delete("win:" + name),
  setTimeout: (fn) => { const id = ++timerId; timers.set(id, fn); return id; },
  clearTimeout: (id) => timers.delete(id),
  fetch: async () => {
    calls++;
    return calls === 1
      ? { status: 200, ok: true, headers: new Headers({ ETag: '"v1"' }), json: async () => ({ value: 1 }) }
      : { status: 304, ok: false, headers: new Headers(), json: async () => null };
  }
};
vm.runInNewContext(source, { window: win, globalThis: win, Headers, Date, TypeError, Error });
assert.equal(typeof win.SportsOneSmartUpdates.createClient, "function");
const client = win.SportsOneSmartUpdates.createClient({ window: win, document: doc, fetch: win.fetch });
const sub = client.subscribe({
  key: "clubs", url: "/api/clubs", intervalMs: 1000,
  onUpdate: (data) => { updates++; assert.equal(data.value, 1); },
  onStatus: (status) => statuses.push(status)
});
await new Promise((resolve) => setImmediate(resolve));
assert.equal(calls, 1);
assert.equal(updates, 1);
assert.ok(statuses.includes("updated"));
await sub.refresh();
assert.equal(calls, 2);
assert.equal(updates, 1, "304 response must not re-render data");
assert.ok(statuses.includes("unchanged"));
assert.equal(JSON.stringify(client.activeKeys()), JSON.stringify(["clubs"]));
sub.stop();
assert.equal(JSON.stringify(client.activeKeys()), JSON.stringify([]));
assert.equal(timers.size, 0);
assert.equal(listeners.size, 0);
assert.throws(() => client.subscribe({ key: "bad" }), /requires key, url and onUpdate/);
console.log("Smart update client tests passed.");
