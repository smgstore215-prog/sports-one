/* Football competition hub — TheSportsDB public v1 */
(() => {
  const API = "https://www.thesportsdb.com/api/v1/json/123";
  const leagues = {
    "4328": { name: "Premier League", country: "England" },
    "4335": { name: "La Liga", country: "Spain" },
    "4331": { name: "Bundesliga", country: "Germany" },
    "4332": { name: "Serie A", country: "Italy" },
    "4334": { name: "Ligue 1", country: "France" }
  };
  const upcoming = document.getElementById("upcoming");
  const results = document.getElementById("results");
  const upcomingStatus = document.getElementById("fixture-status");
  const resultsStatus = document.getElementById("results-status");
  let requestId = 0;

  function matchRow(event) {
    const row = document.createElement("div");
    row.className = "match";
    const when = document.createElement("div");
    when.className = "when";
    const date = event.dateEvent ? new Date(event.dateEvent + "T00:00:00") : null;
    const dateText = date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(date)
      : "Date TBC";
    when.textContent = event.strTime ? dateText + " · " + event.strTime.slice(0, 5) : dateText;
    const teams = document.createElement("div");
    teams.className = "teams";
    const home = String(event.strHomeTeam || event.strEvent || "Match");
    const away = String(event.strAwayTeam || "");
    teams.textContent = away ? home + " vs " + away : home;
    const score = document.createElement("div");
    score.className = "score";
    const hasScore = event.intHomeScore != null && event.intAwayScore != null;
    score.textContent = hasScore ? event.intHomeScore + " – " + event.intAwayScore : "Scheduled";
    row.append(when, teams, score);
    return row;
  }

  async function loadLeague(id) {
    const request = ++requestId;
    const league = leagues[id];
    document.getElementById("league-title").textContent = league.name;
    document.getElementById("league-country").textContent = league.country + " · Upcoming matches";
    upcomingStatus.textContent = "Loading upcoming " + league.name + " fixtures…";
    resultsStatus.textContent = "Loading recent " + league.name + " results…";
    upcoming.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Loading…" }));
    results.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Loading…" }));

    const requests = [
      fetch(API + "/eventsnextleague.php?id=" + encodeURIComponent(id)).then(r => {
        if (!r.ok) throw new Error("Upcoming fixtures request failed");
        return r.json();
      }),
      fetch(API + "/eventspastleague.php?id=" + encodeURIComponent(id)).then(r => {
        if (!r.ok) throw new Error("Recent results request failed");
        return r.json();
      })
    ];
    const [nextResult, pastResult] = await Promise.allSettled(requests);
    if (request !== requestId) return;

    if (nextResult.status === "fulfilled") {
      const events = Array.isArray(nextResult.value.events) ? nextResult.value.events : [];
      upcoming.replaceChildren();
      if (events.length) upcoming.append(...events.slice(0, 12).map(matchRow));
      else upcoming.append(Object.assign(document.createElement("div"), { className: "empty", textContent: "No upcoming fixtures are currently listed for this competition." }));
      upcomingStatus.textContent = events.length ? "Showing " + Math.min(events.length, 12) + " upcoming fixture(s) · TheSportsDB" : "No upcoming fixtures returned.";
    } else {
      upcoming.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Fixtures could not be loaded. Please try again later." }));
      upcomingStatus.textContent = "Upcoming fixtures are temporarily unavailable.";
    }

    if (pastResult.status === "fulfilled") {
      const events = Array.isArray(pastResult.value.events) ? pastResult.value.events : [];
      results.replaceChildren();
      if (events.length) results.append(...events.slice(0, 8).map(matchRow));
      else results.append(Object.assign(document.createElement("div"), { className: "empty", textContent: "No recent results are currently listed for this competition." }));
      resultsStatus.textContent = events.length ? "Showing " + Math.min(events.length, 8) + " recent result(s) · TheSportsDB" : "No recent results returned.";
    } else {
      results.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Recent results could not be loaded. Please try again later." }));
      resultsStatus.textContent = "Recent results are temporarily unavailable.";
    }
  }

  document.getElementById("competitions").addEventListener("click", event => {
    const button = event.target.closest("button[data-league]");
    if (!button) return;
    document.querySelectorAll(".competition").forEach(item => item.classList.toggle("active", item === button));
    loadLeague(button.dataset.league);
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  loadLeague("4328");
})();
