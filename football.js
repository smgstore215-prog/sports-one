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
  const standings = document.getElementById("standings");
  const tableStatus = document.getElementById("table-status");
  const teamProfile = document.getElementById("team-profile");
  const teamProfileTitle = document.getElementById("team-profile-title");
  let requestId = 0;
  let teamProfileRequestId = 0;

  function matchRow(event) {
    const row = document.createElement("div");
    row.className = "match";
    const when = document.createElement("div");
    when.className = "when";
    const date = event.dateEvent ? new Date(event.dateEvent + "T00:00:00") : null;
    const dateText = date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(date)
      : "Date TBC";
    // Convert only timestamps that explicitly include a timezone/UTC offset.
    // TheSportsDB's separate strTime field has no timezone metadata, so never
    // silently reinterpret it as the visitor's local time.
    const timestamp = String(event.strTimestamp || "");
    const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp);
    const instant = hasZone ? new Date(timestamp) : null;
    if (instant && !Number.isNaN(instant.getTime())) {
      const local = new Intl.DateTimeFormat(undefined, {
        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short"
      }).format(instant);
      when.textContent = local + " · your local time";
    } else {
      when.textContent = event.strTime ? dateText + " · " + event.strTime.slice(0, 5) + " (provider time)" : dateText;
    }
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
    if (event.idEvent) {
      const link = document.createElement("a");
      link.className = "match-link";
      link.href = "match.html?id=" + encodeURIComponent(event.idEvent);
      link.textContent = "Match centre ↗";
      row.append(link);
    }
    return row;
  }

  async function loadLeague(id) {
    const request = ++requestId;
    teamProfileRequestId++;
    const league = leagues[id];
    if (!league) return;
    document.getElementById("league-title").textContent = league.name;
    document.getElementById("league-country").textContent = league.country + " · Upcoming matches";
    upcomingStatus.textContent = "Loading upcoming " + league.name + " fixtures…";
    resultsStatus.textContent = "Loading recent " + league.name + " results…";
    tableStatus.textContent = "Loading " + league.name + " standings…";
    standings.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Loading standings…" }));
    teamProfileTitle.textContent = "Team profile";
    teamProfile.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Choose a team from the standings to view its profile." }));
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
      }),
      fetch(API + "/lookuptable.php?l=" + encodeURIComponent(id)).then(r => {
        if (!r.ok) throw new Error("League table request failed");
        return r.json();
      })
    ];
    const [nextResult, pastResult, tableResult] = await Promise.allSettled(requests);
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

    if (tableResult.status === "fulfilled") {
      const rows = Array.isArray(tableResult.value.table) ? tableResult.value.table : [];
      standings.replaceChildren();
      if (rows.length) {
        const table = document.createElement("table"); table.className = "standings-table";
        const thead = document.createElement("thead"), header = document.createElement("tr");
        ["Pos","Club","P","W","D","L","GD","Pts"].forEach(label=>{const th=document.createElement("th");th.textContent=label;header.append(th);});
        thead.append(header); const tbody=document.createElement("tbody");
        rows.forEach((entry,index)=>{
          const tr=document.createElement("tr");
          [entry.intRank||String(index+1),null,entry.intPlayed??"—",entry.intWin??"—",entry.intDraw??"—",entry.intLoss??"—",entry.intGoalDifference??"—",entry.intPoints??"—"].forEach((value,cellIndex)=>{
            const td=document.createElement("td");
            if(cellIndex===1){const button=document.createElement("button");button.className="team-link";button.type="button";button.textContent=entry.strTeam||"Unknown team";button.dataset.teamId=entry.idTeam||"";button.dataset.teamName=entry.strTeam||"Team profile";button.disabled=!entry.idTeam;td.append(button);}
            else td.textContent=String(value);
            tr.append(td);
          });tbody.append(tr);
        });
        table.append(thead,tbody);standings.append(table);tableStatus.textContent="Showing "+rows.length+" team(s) · TheSportsDB";
      } else {standings.append(Object.assign(document.createElement("div"),{className:"empty",textContent:"No league table is currently available for this competition."}));tableStatus.textContent="No standings returned for this competition.";}
    } else {standings.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Standings could not be loaded. Please try again later."}));tableStatus.textContent="League standings are temporarily unavailable.";}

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


  async function loadCountryLeagues() {
    const picker = document.getElementById("football-country");
    const grid = document.getElementById("country-leagues");
    const status = document.getElementById("country-league-status");
    if (!picker || !grid || !status) return;
    status.textContent = "Loading football competitions from TheSportsDB…";
    try {
      const response = await fetch(API + "/all_leagues.php?s=Soccer", { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Competition catalogue request failed");
      const payload = await response.json();
      const entries = Array.isArray(payload.leagues) ? payload.leagues : [];
      const available = entries.filter(item => item && item.idLeague && item.strLeague && item.strCountry);
      if (!available.length) throw new Error("No country competition records returned");
      const countries = [...new Set(available.map(item => String(item.strCountry).trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      countries.forEach(country => { const option=document.createElement("option");option.value=country;option.textContent=country;picker.append(option); });
      let countryInitialized = false;
      function renderCountry() {
        if (countryInitialized) {
          requestId++;
          teamProfileRequestId++;
          document.querySelectorAll(".competition").forEach(item => item.classList.remove("active"));
          document.getElementById("league-title").textContent = "Choose a competition";
          document.getElementById("league-country").textContent = "Select a country or featured league";
          upcoming.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Choose a football competition to view upcoming fixtures." }));
          results.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Choose a football competition to view recent results." }));
          standings.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Choose a football competition to view standings." }));
          upcomingStatus.textContent = "Choose a competition.";
          resultsStatus.textContent = "Choose a competition.";
          tableStatus.textContent = "Choose a competition.";
          teamProfileTitle.textContent = "Team profile";
          teamProfile.replaceChildren(Object.assign(document.createElement("div"), { className: "empty", textContent: "Choose a team from the standings to view its profile." }));
        }
        const country = picker.value;
        const list = country ? available.filter(item => String(item.strCountry).trim() === country) : available;
        grid.replaceChildren();
        list.slice(0, country ? 80 : 30).forEach(item => {
          const id = String(item.idLeague);
          leagues[id] = { name: String(item.strLeague), country: String(item.strCountry) };
          const button = document.createElement("button");button.type="button";button.className="competition";button.dataset.league=id;
          const name=document.createElement("strong");name.textContent=item.strLeague;
          const meta=document.createElement("small");meta.textContent=item.strCountry + (item.strLeagueAlternate ? " · " + item.strLeagueAlternate : "");
          button.append(name,meta);grid.append(button);
        });
        status.textContent = country
          ? (list.length ? "Showing " + Math.min(list.length,80) + " provider-listed competition(s) for " + country + (list.length>80?" · first 80 shown":"") + "." : "No competitions listed for this country by the current provider.")
          : "Showing up to 30 provider-listed football competitions from " + countries.length + " countries. Choose a country to narrow the list.";
        if (!list.length) grid.append(Object.assign(document.createElement("div"),{className:"empty",textContent:"No competitions returned for this country."}));
        countryInitialized = true;
      }
      picker.addEventListener("change",renderCountry);
      renderCountry();
    } catch (error) {
      status.textContent = "The country competition catalogue is temporarily unavailable. Featured leagues remain available below.";
      grid.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Could not load the provider's country and league list. Try again later."}));
    }
  }

  standings.addEventListener("click", async event => {
    const button=event.target.closest("button[data-team-id]");if(!button||!button.dataset.teamId)return;
    const profileRequest=++teamProfileRequestId;
    const teamId=button.dataset.teamId;teamProfileTitle.textContent=button.dataset.teamName;
    teamProfile.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Loading team profile…"}));
    try{
      const response=await fetch(API+"/lookupteam.php?id="+encodeURIComponent(teamId));if(!response.ok)throw new Error("Team profile request failed");
      const payload=await response.json();
      if(profileRequest!==teamProfileRequestId)return;
      const team=Array.isArray(payload.teams)?payload.teams[0]:null;
      if(!team){teamProfile.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"No profile details are available for this team."}));return;}
      const content=document.createElement("div");content.className="profile-content";
      if(team.strBadge){const badge=document.createElement("img");badge.className="team-badge";badge.src=team.strBadge;badge.alt=String(team.strTeam||"Team")+" badge";badge.loading="lazy";content.append(badge);}else content.append(document.createElement("div"));
      const details=document.createElement("div"),heading=document.createElement("h3");heading.textContent=team.strTeam||button.dataset.teamName;
      const meta=document.createElement("div");meta.className="profile-meta";meta.textContent=[team.strLeague,team.strCountry,team.strStadium?"Home ground: "+team.strStadium:"",team.strStadiumLocation].filter(Boolean).join(" · ");details.append(heading,meta);
      if(team.strDescriptionEN){const desc=document.createElement("p");desc.className="profile-description";const raw=String(team.strDescriptionEN);desc.textContent=raw.length>650?raw.slice(0,647)+"…":raw;details.append(desc);}
      if(team.strWebsite){const link=document.createElement("a");link.className="profile-link";link.href=/^https?:\/\//i.test(team.strWebsite)?team.strWebsite:"https://"+team.strWebsite;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Official website ↗";details.append(link);}
      content.append(details);teamProfile.replaceChildren(content);
    }catch(error){if(profileRequest!==teamProfileRequestId)return;teamProfile.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Team profile could not be loaded. Please try again later."}));}
  });

  document.getElementById("competitions").addEventListener("click", event => {
    const button = event.target.closest("button[data-league]");
    if (!button) return;
    document.querySelectorAll(".competition").forEach(item => item.classList.toggle("active", item === button));
    loadLeague(button.dataset.league);
  });
  document.getElementById("country-leagues").addEventListener("click", event => {
    const button = event.target.closest("button[data-league]");
    if (!button) return;
    document.querySelectorAll(".competition").forEach(item => item.classList.toggle("active", item === button));
    loadLeague(button.dataset.league);
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  loadLeague("4328");
  loadCountryLeagues();
})();
