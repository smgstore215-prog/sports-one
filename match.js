/* Individual event page — optional endpoints are fetched on demand. */
(() => {
  const API = "https://www.thesportsdb.com/api/v1/json/123";
  const params = new URLSearchParams(location.search);
  const eventId = params.get("id");
  const $ = id => document.getElementById(id);
  const safe = value => value == null || value === "" ? "—" : String(value);
  function rows(container, entries) {
    container.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement("div"); empty.className = "empty";
      empty.textContent = "No additional data is currently available for this event.";
      container.append(empty); return;
    }
    entries.forEach(([label,value]) => {
      if (value == null || value === "") return;
      const row = document.createElement("div"); row.className = "data-row";
      const strong = document.createElement("strong"); strong.textContent = label;
      const span = document.createElement("span"); span.textContent = String(value);
      row.append(strong,span); container.append(row);
    });
    if (!container.childElementCount) {
      const empty = document.createElement("div"); empty.className = "empty";
      empty.textContent = "The provider returned no populated fields."; container.append(empty);
    }
  }
  async function fetchJson(path) {
    const response = await fetch(API + "/" + path);
    if (!response.ok) throw new Error("Request failed (" + response.status + ")");
    return response.json();
  }
  async function optional(buttonId, targetId, endpoint, key) {
    const button = $(buttonId), target = $(targetId);
    button.disabled = true; button.textContent = "Loading…";
    try {
      const payload = await fetchJson(endpoint + "?id=" + encodeURIComponent(eventId));
      const values = Array.isArray(payload[key]) ? payload[key] : [];
      const limitedValues = values.slice(0, 50);
      rows(target, limitedValues.map((item,index) => {
        if (typeof item !== "object" || item === null) return ["Item " + (index+1), item];
        const label = item.strEvent || item.strPlayer || item.strTeam || item.strStat || item.strTimeline || "Detail " + (index+1);
        const value = Object.entries(item).filter(([k,v]) => k.startsWith("str") || k.startsWith("int")).map(([k,v]) => k.replace(/^(str|int)/,"").replace(/([A-Z])/g," $1").trim() + ": " + v).join(" · ");
        return [label,value];
      }));
      if (values.length > limitedValues.length) {
        const note = document.createElement("div");
        note.className = "hint";
        note.textContent = "Showing the first 50 of " + values.length + " provider records.";
        target.append(note);
      }
    } catch (error) {
      target.replaceChildren();
      const message = document.createElement("div"); message.className = "error";
      message.textContent = "This data could not be loaded. The endpoint may not cover this sport or event.";
      target.append(message);
    } finally {
      button.disabled = false; button.textContent = "Reload";
    }
  }
  if (!eventId || !/^[A-Za-z0-9_-]+$/.test(eventId)) {
    $("event-status").textContent = "A valid event ID is required. Open this page from a fixture card.";
    $("description").textContent = "No event was selected.";
    return;
  }
  fetchJson("lookupevent.php?id=" + encodeURIComponent(eventId)).then(payload => {
    const event = Array.isArray(payload.events) ? payload.events[0] : null;
    if (!event) throw new Error("No event returned");
    $("league").textContent = [event.strSport,event.strLeague].filter(Boolean).join(" · ") || "Match";
    $("home").textContent = safe(event.strHomeTeam || event.strEvent);
    $("away").textContent = safe(event.strAwayTeam);
    const hasScore = event.intHomeScore != null || event.intAwayScore != null;
    $("score").textContent = hasScore ? safe(event.intHomeScore) + " – " + safe(event.intAwayScore) : "vs";
    const eventMeta = [event.dateEvent, event.strTime ? event.strTime + " (provider time)" : "", event.strVenue, event.strCity, event.strCountry].filter(Boolean);
    $("meta").textContent = eventMeta.join(" · ") || "Event details supplied by TheSportsDB";
    $("event-status").textContent = event.strStatus || event.strPostponed || "Event record loaded · scores may not be live";
    $("description").textContent = [event.strSeason,event.strRound,event.strDescriptionEN].filter(Boolean).join(" · ") || "No further description is available for this event.";
    document.title = ($("home").textContent + " vs " + $("away").textContent + " — SPORTS ONE").slice(0,100);
  }).catch(() => {
    $("event-status").textContent = "Match details are unavailable. Check the event ID or try again later.";
    $("description").textContent = "TheSportsDB did not return a match record for this event.";
  });
  $("load-results").addEventListener("click", () => optional("load-results","results-data","eventresults.php","results"));
  $("load-timeline").addEventListener("click", () => optional("load-timeline","timeline-data","lookuptimeline.php","timeline"));
  $("load-stats").addEventListener("click", () => optional("load-stats","stats-data","lookupeventstats.php","eventstats"));
})();