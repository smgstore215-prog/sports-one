/* SPORTS ONE Smart Updates — opt-in, component-level conditional polling.
 * No subscriptions are started automatically. A page must configure a real endpoint.
 */
(function (root) {
  "use strict";

  function createClient(options) {
    const config = options || {};
    const fetcher = config.fetch || root.fetch.bind(root);
    const doc = config.document || root.document;
    const win = config.window || root;
    const subscriptions = new Map();

    function subscribe(settings) {
      if (!settings || !settings.key || !settings.url || typeof settings.onUpdate !== "function") {
        throw new TypeError("A subscription requires key, url and onUpdate.");
      }
      if (subscriptions.has(settings.key)) {
        throw new Error("A subscription with this key already exists.");
      }

      const interval = Math.max(30000, Number(settings.intervalMs) || 60000);
      const headers = new Headers({ Accept: "application/json" });
      const state = {
        etag: null, timer: null, stopped: false, inFlight: false,
        lastUpdated: null, lastError: null
      };

      function notifyStatus(status, detail) {
        if (typeof settings.onStatus === "function") settings.onStatus(status, detail || null);
      }

      async function refresh() {
        if (state.stopped || state.inFlight || (win.navigator && win.navigator.onLine === false)) return;
        state.inFlight = true;
        const requestHeaders = new Headers(headers);
        if (state.etag) requestHeaders.set("If-None-Match", state.etag);
        try {
          const response = await fetcher(settings.url, {
            method: "GET", headers: requestHeaders, credentials: settings.credentials || "same-origin",
            cache: "no-store"
          });
          if (response.status === 304) {
            state.lastError = null;
            notifyStatus("unchanged", { lastUpdated: state.lastUpdated });
            return;
          }
          if (!response.ok) throw new Error("Update request failed (" + response.status + ").");
          const payload = await response.json();
          const nextEtag = response.headers && response.headers.get("ETag");
          const changed = !state.etag || !nextEtag || nextEtag !== state.etag;
          state.etag = nextEtag || state.etag;
          state.lastError = null;
          if (changed) {
            state.lastUpdated = new Date().toISOString();
            settings.onUpdate(payload, { etag: state.etag, updatedAt: state.lastUpdated });
            if (typeof win.dispatchEvent === "function" && typeof win.CustomEvent === "function") {
              win.dispatchEvent(new win.CustomEvent("sports-one:data-updated", {
                detail: { key: settings.key, updatedAt: state.lastUpdated }
              }));
            }
            notifyStatus("updated", { lastUpdated: state.lastUpdated });
          } else {
            notifyStatus("unchanged", { lastUpdated: state.lastUpdated });
          }
        } catch (error) {
          state.lastError = error;
          notifyStatus("error", { message: error && error.message ? error.message : "Update unavailable." });
        } finally {
          state.inFlight = false;
        }
      }

      function schedule() {
        if (state.stopped || state.timer || (doc && doc.visibilityState === "hidden")) return;
        state.timer = win.setTimeout(async function () {
          state.timer = null;
          await refresh();
          schedule();
        }, interval);
      }

      function onVisibility() {
        if (doc && doc.visibilityState === "hidden") {
          if (state.timer) win.clearTimeout(state.timer);
          state.timer = null;
        } else {
          refresh();
          schedule();
        }
      }
      function onOnline() { refresh(); schedule(); }
      function onOffline() {
        if (state.timer) win.clearTimeout(state.timer);
        state.timer = null;
        notifyStatus("offline", { lastUpdated: state.lastUpdated });
      }

      if (doc && doc.addEventListener) doc.addEventListener("visibilitychange", onVisibility);
      if (win.addEventListener) {
        win.addEventListener("online", onOnline);
        win.addEventListener("offline", onOffline);
      }

      const handle = {
        refresh,
        stop: function () {
          if (state.stopped) return;
          state.stopped = true;
          if (state.timer) win.clearTimeout(state.timer);
          if (doc && doc.removeEventListener) doc.removeEventListener("visibilitychange", onVisibility);
          if (win.removeEventListener) {
            win.removeEventListener("online", onOnline);
            win.removeEventListener("offline", onOffline);
          }
          subscriptions.delete(settings.key);
        },
        getState: function () {
          return { lastUpdated: state.lastUpdated, lastError: state.lastError && state.lastError.message, inFlight: state.inFlight };
        }
      };
      subscriptions.set(settings.key, handle);
      if (settings.enabled !== false) {
        refresh();
        schedule();
      }
      return handle;
    }

    return {
      subscribe,
      stopAll: function () { Array.from(subscriptions.values()).forEach(function (item) { item.stop(); }); },
      activeKeys: function () { return Array.from(subscriptions.keys()); }
    };
  }

  root.SportsOneSmartUpdates = { createClient: createClient };
})(typeof window !== "undefined" ? window : globalThis);
