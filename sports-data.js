/* Sports One data connection
 * Provider: TheSportsDB public v1 API.
 * The free events-by-day endpoint supplies schedules/results, not live scores.
 * The provider documents dedicated live-score functionality as premium.
 */
(() => {
  const API = "https://www.thesportsdb.com/api/v1/json/123";
  const list = document.getElementById("fixturelist");
  const status = document.getElementById("feed-status");
  const dateLabel = document.getElementById("selected-date");
  const previousButton = document.getElementById("previous-day");
  const todayButton = document.getElementById("today");
  const nextButton = document.getElementById("next-day");
  if (!list || !status) return;

  const pad = n => String(n).padStart(2, "0");
  const formatDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let selectedDate = new Date(today);
  let requestNumber = 0;

  const prettyDate = date => new Intl.DateTimeFormat(undefined, {
    weekday: "short", day: "numeric", month: "short", year: "numeric"
  }).format(date);

  const makeFixture = event => {
    const row = document.createElement("div");
    row.className = "fixture";
    const rawSport = String(event.strSport || "Other");
    const normalizedSport = rawSport.toLowerCase() === "soccer" ? "Football" : rawSport;
    row.dataset.sport = normalizedSport;

    const time = document.createElement("div");
    time.className = "fixturetime";
    time.textContent = event.strTime ? event.strTime.slice(0, 5) : "TIME TBC";

    const teams = document.createElement("div");
    teams.className = "fixtureteams";
    const home = String(event.strHomeTeam || event.strEvent || "Event");
    const away = String(event.strAwayTeam || "");
    const hasScore = event.intHomeScore != null && event.intAwayScore != null;
    const score = hasScore ? ` · ${event.intHomeScore}–${event.intAwayScore}` : "";
    teams.textContent = away ? `${home} vs ${away}${score}` : home;

    const sport = document.createElement("div");
    sport.className = "sportlabel";
    sport.textContent = normalizedSport;
    row.append(time, teams, sport);
    if (event.idEvent) {
      const link = document.createElement("a");
      link.className = "match-link";
      link.href = "match.html?id=" + encodeURIComponent(event.idEvent);
      link.textContent = "Match centre ↗";
      link.setAttribute("aria-label", "View match details for " + (away ? home + " vs " + away : home));
      row.append(link);
    }
    return row;
  };

  function applySportFilter() {
    const active = document.querySelector("#filters .filter.active");
    const sport = active ? active.dataset.sport : "all";
    list.querySelectorAll(".fixture").forEach(row => {
      row.hidden = sport !== "all" && row.dataset.sport !== sport;
    });
  }

  async function loadEvents() {
    const thisRequest = ++requestNumber;
    const dateString = formatDate(selectedDate);
    if (dateLabel) dateLabel.textContent = prettyDate(selectedDate);
    status.textContent = `Loading events for ${prettyDate(selectedDate)}…`;
    if (previousButton) previousButton.disabled = false;
    if (nextButton) nextButton.disabled = false;
    try {
      const response = await fetch(`${API}/eventsday.php?d=${encodeURIComponent(dateString)}`, {
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error(`Sports data request failed (${response.status})`);
      const payload = await response.json();
      if (thisRequest !== requestNumber) return;
      const events = Array.isArray(payload.events) ? payload.events : [];
      if (!events.length) {
        list.replaceChildren();
        status.textContent = `No events found for ${prettyDate(selectedDate)}. Try another date.`;
        return;
      }
      list.replaceChildren(...events.map(makeFixture));
      applySportFilter();
      status.textContent = `Showing ${events.length} event(s) for ${prettyDate(selectedDate)} · TheSportsDB schedule data; coverage varies.`;
    } catch (error) {
      if (thisRequest !== requestNumber) return;
      console.warn("Sports One data feed:", error);
      list.replaceChildren();
      status.textContent = "Sports data is temporarily unavailable. Please try again shortly.";
    }
  }

  function moveDate(days) {
    selectedDate.setDate(selectedDate.getDate() + days);
    loadEvents();
  }

  previousButton?.addEventListener("click", () => moveDate(-1));
  nextButton?.addEventListener("click", () => moveDate(1));
  todayButton?.addEventListener("click", () => {
    selectedDate = new Date(today);
    loadEvents();
  });

  loadEvents();
})();
