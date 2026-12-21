/* Shared date-based data loader for Cricket, Basketball and Tennis hubs. */
(() => {
  const API = "https://www.thesportsdb.com/api/v1/json/123";
  const sport = document.body.dataset.sport;
  const list = document.getElementById("event-list");
  const status = document.getElementById("feed-status");
  const dateLabel = document.getElementById("selected-date");
  const pad = value => String(value).padStart(2, "0");
  const toISO = date => date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  const pretty = date => new Intl.DateTimeFormat(undefined, { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(date);
  let selected = new Date(); selected.setHours(0,0,0,0);
  let requestId = 0;

  function eventCard(event) {
    const card = document.createElement("div"); card.className = "event";
    const when = document.createElement("div"); when.className = "when";
    const date = event.dateEvent ? new Date(event.dateEvent + "T00:00:00") : selected;
    const dateText = Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short"}).format(date);
    const timestamp = String(event.strTimestamp || "");
    const hasZone = /(?:Z|[+-]\\d{2}:?\\d{2})$/i.test(timestamp);
    const instant = hasZone ? new Date(timestamp) : null;
    let timeText = "TIME TBC";
    if (instant && !Number.isNaN(instant.getTime())) {
      timeText = new Intl.DateTimeFormat(undefined, {
        hour: "2-digit", minute: "2-digit", timeZoneName: "short"
      }).format(instant) + " · your local time";
    } else if (event.strTime) {
      timeText = event.strTime.slice(0, 5) + " (provider time)";
    }
    when.textContent = (dateText ? dateText + " · " : "") + timeText;
    const teams = document.createElement("div"); teams.className = "teams";
    const home = String(event.strHomeTeam || event.strEvent || "Event");
    const away = String(event.strAwayTeam || "");
    const score = event.intHomeScore != null && event.intAwayScore != null ? " · " + event.intHomeScore + "–" + event.intAwayScore : "";
    teams.textContent = away ? home + " vs " + away + score : home;
    const league = document.createElement("div"); league.className = "league";
    league.textContent = event.strLeague || sport;
    card.append(when,teams,league);
    if (event.idEvent) {
      const link = document.createElement("a");
      link.className = "match-link";
      link.href = "match.html?id=" + encodeURIComponent(event.idEvent);
      link.textContent = "Match centre ↗";
      card.append(link);
    }
    return card;
  }

  async function load() {
    const current = ++requestId;
    const date = toISO(selected);
    dateLabel.textContent = pretty(selected);
    status.textContent = "Loading " + sport.toLowerCase() + " events for " + pretty(selected) + "…";
    list.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Loading events…"}));
    try {
      const response = await fetch(API + "/eventsday.php?d=" + encodeURIComponent(date) + "&s=" + encodeURIComponent(sport), {headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Sports data request failed (" + response.status + ")");
      const payload = await response.json();
      if (current !== requestId) return;
      const events = Array.isArray(payload.events) ? payload.events : [];
      list.replaceChildren();
      if (!events.length) {
        list.append(Object.assign(document.createElement("div"),{className:"empty",textContent:"No " + sport.toLowerCase() + " events were listed for this date. Try another day."}));
        status.textContent = "No events returned · " + pretty(selected);
        return;
      }
      list.append(...events.map(eventCard));
      status.textContent = "Showing " + events.length + " event(s) · TheSportsDB public schedule data.";
    } catch (error) {
      if (current !== requestId) return;
      list.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Sports data is temporarily unavailable. Please try again later."}));
      status.textContent = "Could not load " + sport.toLowerCase() + " events.";
    }
  }
  async function loadCricketCompetitions() {
    if (sport !== "Cricket") return;
    const picker = document.getElementById("cricket-country");
    const grid = document.getElementById("cricket-competitions");
    const message = document.getElementById("cricket-competition-status");
    const fixtures = document.getElementById("cricket-league-events");
    const fixturesStatus = document.getElementById("cricket-league-events-status");
    if (!picker || !grid || !message || !fixtures || !fixturesStatus) return;
    let competitionRequestId = 0;
    message.textContent = "Loading cricket competitions…";
    try {
      const response = await fetch(API + "/all_leagues.php?s=Cricket", {headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Cricket competition catalogue request failed");
      const payload = await response.json();
      const entries = Array.isArray(payload.leagues) ? payload.leagues.filter(item=>item && item.idLeague && item.strLeague) : [];
      if (!entries.length) throw new Error("No cricket competitions returned");
      const countries = [...new Set(entries.map(item=>String(item.strCountry||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      countries.forEach(country=>{const option=document.createElement("option");option.value=country;option.textContent=country;picker.append(option);});
      function render() {
        competitionRequestId++;
        fixtures.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Choose a cricket competition to view its fixtures and recent events."}));
        fixturesStatus.textContent="Choose a competition from the list above.";
        const country=picker.value;
        const matches=country?entries.filter(item=>String(item.strCountry||"").trim()===country):entries;
        grid.replaceChildren();
        matches.slice(0,country?80:36).forEach(item=>{
          const button=document.createElement("button");button.type="button";button.className="competition";button.dataset.leagueId=String(item.idLeague);
          const title=document.createElement("strong");title.textContent=String(item.strLeague);
          const meta=document.createElement("small");meta.textContent=String(item.strCountry||"Country not listed");
          button.append(title,meta);grid.append(button);
        });
        message.textContent=country?"Showing "+Math.min(matches.length,80)+" provider-listed competition(s) for "+country+(matches.length>80?" · first 80 shown":"."):"Showing up to 36 cricket competitions across "+countries.length+" listed countries. Choose a country to narrow the list.";
        if(!matches.length)grid.append(Object.assign(document.createElement("div"),{className:"empty",textContent:"No provider-listed cricket competitions for this country."}));
      }
      picker.addEventListener("change",render);
      grid.addEventListener("click",async event=>{
        const button=event.target.closest("button[data-league-id]");if(!button)return;
        const request = ++competitionRequestId;
        grid.querySelectorAll("button").forEach(item=>item.classList.toggle("active",item===button));
        fixtures.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Loading "+button.querySelector("strong").textContent+" fixtures…"}));
        fixturesStatus.textContent="Loading competition schedule from TheSportsDB…";
        const id=encodeURIComponent(button.dataset.leagueId);
        const [next,past]=await Promise.allSettled([
          fetch(API+"/eventsnextleague.php?id="+id).then(r=>{if(!r.ok)throw new Error("Upcoming request failed");return r.json();}),
          fetch(API+"/eventspastleague.php?id="+id).then(r=>{if(!r.ok)throw new Error("Results request failed");return r.json();})
        ]);
        if (request !== competitionRequestId) return;
        const events=[...(next.status==="fulfilled"&&Array.isArray(next.value.events)?next.value.events:[]),...(past.status==="fulfilled"&&Array.isArray(past.value.events)?past.value.events:[])];
        const failedFeeds=Number(next.status!=="fulfilled")+Number(past.status!=="fulfilled");
        fixtures.replaceChildren();
        if(events.length){
          fixtures.append(...events.slice(0,16).map(eventCard));
          fixturesStatus.textContent="Showing up to 16 upcoming and recent event(s)."+(failedFeeds?" One data feed is temporarily unavailable.":" Availability depends on provider coverage.");
        } else {
          const emptyMessage=failedFeeds===2?"Competition fixtures are temporarily unavailable. Please try again later.":"No upcoming or recent events are currently listed for this competition.";
          fixtures.append(Object.assign(document.createElement("div"),{className:"empty",textContent:emptyMessage}));
          fixturesStatus.textContent=failedFeeds===2?"Both fixture feeds failed to load.":"No competition events returned. The provider may not publish fixtures for this league.";
        }
      });
      render();
    } catch(error) {
      message.textContent="The cricket competition catalogue is temporarily unavailable.";
      grid.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Could not load country and competition options. The date-based schedule above remains available."}));
    }
  }


  async function loadBasketballCompetitions() {
    if (sport !== "Basketball") return;
    const picker = document.getElementById("basketball-country");
    const grid = document.getElementById("basketball-competitions");
    const message = document.getElementById("basketball-competition-status");
    const fixtures = document.getElementById("basketball-league-events");
    const fixturesStatus = document.getElementById("basketball-league-events-status");
    if (!picker || !grid || !message || !fixtures || !fixturesStatus) return;
    let competitionRequestId = 0;
    message.textContent = "Loading basketball competitions…";
    try {
      const response = await fetch(API + "/all_leagues.php?s=Basketball", {headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Basketball competition catalogue request failed");
      const payload = await response.json();
      const entries = Array.isArray(payload.leagues) ? payload.leagues.filter(item=>item && item.idLeague && item.strLeague) : [];
      if (!entries.length) throw new Error("No basketball competitions returned");
      const countries = [...new Set(entries.map(item=>String(item.strCountry||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      countries.forEach(country=>{const option=document.createElement("option");option.value=country;option.textContent=country;picker.append(option);});
      function render() {
        competitionRequestId++;
        fixtures.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Choose a basketball competition to view its fixtures and recent events."}));
        fixturesStatus.textContent="Choose a competition from the list above.";
        const country=picker.value;
        const matches=country?entries.filter(item=>String(item.strCountry||"").trim()===country):entries;
        grid.replaceChildren();
        matches.slice(0,country?80:36).forEach(item=>{
          const button=document.createElement("button");button.type="button";button.className="competition";button.dataset.leagueId=String(item.idLeague);
          const title=document.createElement("strong");title.textContent=String(item.strLeague);
          const meta=document.createElement("small");meta.textContent=String(item.strCountry||"Country not listed");
          button.append(title,meta);grid.append(button);
        });
        message.textContent=country?"Showing "+Math.min(matches.length,80)+" provider-listed competition(s) for "+country+(matches.length>80?" · first 80 shown":"."):"Showing up to 36 basketball competitions across "+countries.length+" listed countries. Choose a country to narrow the list.";
        if(!matches.length)grid.append(Object.assign(document.createElement("div"),{className:"empty",textContent:"No provider-listed basketball competitions for this country."}));
      }
      picker.addEventListener("change",render);
      grid.addEventListener("click",async event=>{
        const button=event.target.closest("button[data-league-id]");if(!button)return;
        const request = ++competitionRequestId;
        grid.querySelectorAll("button").forEach(item=>item.classList.toggle("active",item===button));
        fixtures.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Loading "+button.querySelector("strong").textContent+" fixtures…"}));
        fixturesStatus.textContent="Loading competition schedule from TheSportsDB…";
        const id=encodeURIComponent(button.dataset.leagueId);
        const [next,past]=await Promise.allSettled([
          fetch(API+"/eventsnextleague.php?id="+id).then(r=>{if(!r.ok)throw new Error("Upcoming request failed");return r.json();}),
          fetch(API+"/eventspastleague.php?id="+id).then(r=>{if(!r.ok)throw new Error("Results request failed");return r.json();})
        ]);
        if (request !== competitionRequestId) return;
        const events=[...(next.status==="fulfilled"&&Array.isArray(next.value.events)?next.value.events:[]),...(past.status==="fulfilled"&&Array.isArray(past.value.events)?past.value.events:[])];
        const failedFeeds=Number(next.status!=="fulfilled")+Number(past.status!=="fulfilled");
        fixtures.replaceChildren();
        if(events.length){
          fixtures.append(...events.slice(0,16).map(eventCard));
          fixturesStatus.textContent="Showing up to 16 upcoming and recent event(s)."+(failedFeeds?" One data feed is temporarily unavailable.":" Availability depends on provider coverage.");
        } else {
          const emptyMessage=failedFeeds===2?"Competition fixtures are temporarily unavailable. Please try again later.":"No upcoming or recent events are currently listed for this competition.";
          fixtures.append(Object.assign(document.createElement("div"),{className:"empty",textContent:emptyMessage}));
          fixturesStatus.textContent=failedFeeds===2?"Both fixture feeds failed to load.":"No competition events returned. The provider may not publish fixtures for this league.";
        }
      });
      render();
    } catch(error) {
      message.textContent="The basketball competition catalogue is temporarily unavailable.";
      grid.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Could not load country and competition options. The date-based schedule above remains available."}));
    }
  }

  async function loadTennisCompetitions() {
    if (sport !== "Tennis") return;
    const picker = document.getElementById("tennis-country");
    const grid = document.getElementById("tennis-competitions");
    const message = document.getElementById("tennis-competition-status");
    const fixtures = document.getElementById("tennis-league-events");
    const fixturesStatus = document.getElementById("tennis-league-events-status");
    if (!picker || !grid || !message || !fixtures || !fixturesStatus) return;
    let competitionRequestId = 0;
    message.textContent = "Loading tennis competitions…";
    try {
      const response = await fetch(API + "/all_leagues.php?s=Tennis", {headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Tennis competition catalogue request failed");
      const payload = await response.json();
      const entries = Array.isArray(payload.leagues) ? payload.leagues.filter(item=>item && item.idLeague && item.strLeague) : [];
      if (!entries.length) throw new Error("No tennis competitions returned");
      const countries = [...new Set(entries.map(item=>String(item.strCountry||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      countries.forEach(country=>{const option=document.createElement("option");option.value=country;option.textContent=country;picker.append(option);});
      function render() {
        competitionRequestId++;
        fixtures.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Choose a tennis competition to view its fixtures and recent events."}));
        fixturesStatus.textContent="Choose a competition from the list above.";
        const country=picker.value;
        const matches=country?entries.filter(item=>String(item.strCountry||"").trim()===country):entries;
        grid.replaceChildren();
        matches.slice(0,country?80:36).forEach(item=>{
          const button=document.createElement("button");button.type="button";button.className="competition";button.dataset.leagueId=String(item.idLeague);
          const title=document.createElement("strong");title.textContent=String(item.strLeague);
          const meta=document.createElement("small");meta.textContent=String(item.strCountry||"Country not listed");
          button.append(title,meta);grid.append(button);
        });
        message.textContent=country?"Showing "+Math.min(matches.length,80)+" provider-listed competition(s) for "+country+(matches.length>80?" · first 80 shown":"."):"Showing up to 36 tennis competitions across "+countries.length+" listed countries. Choose a country to narrow the list.";
        if(!matches.length)grid.append(Object.assign(document.createElement("div"),{className:"empty",textContent:"No provider-listed tennis competitions for this country."}));
      }
      picker.addEventListener("change",render);
      grid.addEventListener("click",async event=>{
        const button=event.target.closest("button[data-league-id]");if(!button)return;
        const request = ++competitionRequestId;
        grid.querySelectorAll("button").forEach(item=>item.classList.toggle("active",item===button));
        fixtures.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Loading "+button.querySelector("strong").textContent+" fixtures…"}));
        fixturesStatus.textContent="Loading competition schedule from TheSportsDB…";
        const id=encodeURIComponent(button.dataset.leagueId);
        const [next,past]=await Promise.allSettled([
          fetch(API+"/eventsnextleague.php?id="+id).then(r=>{if(!r.ok)throw new Error("Upcoming request failed");return r.json();}),
          fetch(API+"/eventspastleague.php?id="+id).then(r=>{if(!r.ok)throw new Error("Results request failed");return r.json();})
        ]);
        if (request !== competitionRequestId) return;
        const events=[...(next.status==="fulfilled"&&Array.isArray(next.value.events)?next.value.events:[]),...(past.status==="fulfilled"&&Array.isArray(past.value.events)?past.value.events:[])];
        const failedFeeds=Number(next.status!=="fulfilled")+Number(past.status!=="fulfilled");
        fixtures.replaceChildren();
        if(events.length){
          fixtures.append(...events.slice(0,16).map(eventCard));
          fixturesStatus.textContent="Showing up to 16 upcoming and recent event(s)."+(failedFeeds?" One data feed is temporarily unavailable.":" Availability depends on provider coverage.");
        } else {
          const emptyMessage=failedFeeds===2?"Competition fixtures are temporarily unavailable. Please try again later.":"No upcoming or recent events are currently listed for this competition.";
          fixtures.append(Object.assign(document.createElement("div"),{className:"empty",textContent:emptyMessage}));
          fixturesStatus.textContent=failedFeeds===2?"Both fixture feeds failed to load.":"No competition events returned. The provider may not publish fixtures for this tournament.";
        }
      });
      render();
    } catch(error) {
      message.textContent="The tennis competition catalogue is temporarily unavailable.";
      grid.replaceChildren(Object.assign(document.createElement("div"),{className:"empty",textContent:"Could not load country and competition options. The date-based schedule above remains available."}));
    }
  }

  function shift(days) { selected.setDate(selected.getDate()+days); load(); }
  document.getElementById("previous-day").addEventListener("click",()=>shift(-1));
  document.getElementById("next-day").addEventListener("click",()=>shift(1));
  document.getElementById("today").addEventListener("click",()=>{selected=new Date();selected.setHours(0,0,0,0);load();});
  document.getElementById("year").textContent = new Date().getFullYear();
  load();
  loadCricketCompetitions();
  loadBasketballCompetitions();
  loadTennisCompetitions();
})();