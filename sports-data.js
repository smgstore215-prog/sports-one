/* Sports One data connection
 * Provider: TheSportsDB public v1 API.
 * The free endpoint supplies event schedules/results; premium v2 is required
 * for the provider's dedicated live-score endpoints.
 */
(() => {
  const API = "https://www.thesportsdb.com/api/v1/json/123";
  const list = document.getElementById("fixturelist");
  const status = document.getElementById("feed-status");
  if (!list || !status) return;

  const localDate = () => {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const safe = value => String(value || "");
  const timeLabel = event => {
    if (!event.strTime) return "TODAY";
    return event.strTime.slice(0, 5);
  };
  const makeFixture = event => {
    const row = document.createElement("div");
    row.className = "fixture";
    const rawSport = safe(event.strSport || "Other");\n    const normalizedSport = rawSport.toLowerCase() === "soccer" ? "Football" : rawSport;\n    row.dataset.sport = normalizedSport;
    const time = document.createElement("div");
    time.className = "fixturetime";
    time.textContent = timeLabel(event);
    const teams = document.createElement("div");
    teams.className = "fixtureteams";
    const home = safe(event.strHomeTeam || event.strEvent || "Event");
    const away = safe(event.strAwayTeam);
    const score = event.intHomeScore != null && event.intAwayScore != null
      ? ` · ${event.intHomeScore}–${event.intAwayScore}`
      : "";
    teams.textContent = away ? `${home} vs ${away}${score}` : home;
    const sport = document.createElement("div");
    sport.className = "sportlabel";
    sport.textContent = normalizedSport;
    row.append(time, teams, sport);
    return row;
  };

  async function loadTodaysEvents() {
    status.textContent = "Loading today’s events from TheSportsDB…";
    try {
      const response = await fetch(`${API}/eventsday.php?d=${encodeURIComponent(localDate())}`, {
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error(`Sports data request failed (${response.status})`);
      const payload = await response.json();
      const events = Array.isArray(payload.events) ? payload.events : [];
      if (!events.length) {
        status.textContent = "No events were returned for today. The sample fixtures remain as a preview.";
        return;
      }
      list.replaceChildren(...events.map(makeFixture));
      status.textContent = `Showing ${events.length} event(s) scheduled today · Data: TheSportsDB. Times and coverage depend on provider availability.`;
      document.querySelectorAll("#filters button[data-sport]").forEach(button => {
        button.classList.toggle("active", button.dataset.sport === "all");
      });
    } catch (error) {
      console.warn("Sports One data feed:", error);
      status.textContent = "The sports-data feed is temporarily unavailable. Preview fixtures are shown instead.";
    }
  }

  loadTodaysEvents();
})();
