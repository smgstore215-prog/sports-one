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
  const calendarButton = document.getElementById("download-calendar");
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
    time.textContent = event.strTime ? event.strTime.slice(0, 5) + " (provider time)" : "TIME TBC";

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
        if (calendarButton) calendarButton.disabled = true;
        list.replaceChildren();
        status.textContent = `No events found for ${prettyDate(selectedDate)}. Try another date.`;
        return;
      }
      list.replaceChildren(...events.map(makeFixture));
      if (calendarButton) calendarButton.disabled = false;
      applySportFilter();
      status.textContent = `Showing ${events.length} event(s) for ${prettyDate(selectedDate)} · TheSportsDB schedule data; coverage varies.`;
    } catch (error) {
      if (thisRequest !== requestNumber) return;
      console.warn("Sports One data feed:", error);
      list.replaceChildren();
      if (calendarButton) calendarButton.disabled = true;
      status.textContent = "Sports data is temporarily unavailable. Please try again shortly.";
    }
  }


  function escapeICS(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }
  function downloadCalendar() {
    const rows = [...list.querySelectorAll(".fixture")].filter(row => !row.hidden);
    if (!rows.length) { status.textContent = "No visible fixtures to export."; return; }
    const date = formatDate(selectedDate).replace(/-/g, "");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const events = rows.map((row, index) => {
      const timeText = row.querySelector(".fixturetime")?.textContent || "";
      const match = timeText.match(/^(\d{1,2}):(\d{2})(?: \(provider time\))?$/);
      const start = match ? date + "T" + pad(Number(match[1])) + match[2] + "00" : date;
      const summary = row.querySelector(".fixtureteams")?.textContent || "Sports event";
      const sport = row.querySelector(".sportlabel")?.textContent || "Sport";
      const link = row.querySelector(".match-link")?.href || "";
      return ["BEGIN:VEVENT","UID:sports-one-" + date + "-" + index + "@sports-one","DTSTAMP:" + stamp,match ? "DTSTART:" + start : "DTSTART;VALUE=DATE:" + date, "SUMMARY:" + escapeICS(summary), "CATEGORIES:" + escapeICS(sport), ...(match ? ["DESCRIPTION:" + escapeICS("Provider time: " + match[1] + ":" + match[2] + " (timezone not supplied). Calendar apps may interpret this floating time in your local timezone.")] : []), ...(link ? ["URL:" + link] : []), "END:VEVENT"].join("\r\n");
    });
    const calendar = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//SPORTS ONE//Fixtures//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",...events,"END:VCALENDAR"].join("\r\n");
    const blob = new Blob([calendar], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "sports-one-fixtures-" + date + ".ics";
    document.body.append(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
    status.textContent = "Calendar file prepared with " + rows.length + " visible fixture(s). Import it into your calendar app.";
  }
  calendarButton?.addEventListener("click", downloadCalendar);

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
