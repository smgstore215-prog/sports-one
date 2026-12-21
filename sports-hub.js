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
    when.textContent = (dateText ? dateText + " · " : "") + (event.strTime ? event.strTime.slice(0,5) : "TIME TBC");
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
  function shift(days) { selected.setDate(selected.getDate()+days); load(); }
  document.getElementById("previous-day").addEventListener("click",()=>shift(-1));
  document.getElementById("next-day").addEventListener("click",()=>shift(1));
  document.getElementById("today").addEventListener("click",()=>{selected=new Date();selected.setHours(0,0,0,0);load();});
  document.getElementById("year").textContent = new Date().getFullYear();
  load();
})();