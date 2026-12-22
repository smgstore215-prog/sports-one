# SPORTS ONE — Australia-first sports category coverage

**Status:** Category framework and research checklist; not a claim that every sport already has a complete club directory, live data feed, or licensed competition feed.

**Scope rule:** Complete the Australia discovery and category foundation first. Do not expand Discover Sports to other countries until the Australian pass is complete.

## Authoritative national baseline

Use the Australian Sports Commission (ASC) Australian Sports Directory and its Get Involved catalogue as the primary national reference points:

- https://www.ausport.gov.au/australian_sports_directory
- https://www.ausport.gov.au/get-involved
- https://www.ausport.gov.au/recognition_of_national_sporting_organisations

The ASC directory identifies recognised National Sporting Organisations (NSOs) and National Sporting Organisations for People with Disability (NSODs). Recognition status is not the same as a guarantee of funding, endorsement, local club coverage, or live-data availability. Organisations may also operate without ASC recognition.

For Victorian club discovery, cross-check state bodies and council directories, including:
- https://sport.vic.gov.au/our-sector/state-sporting-associations
- https://sportnortheast.com.au/sport-specific-directory/
- https://www.nillumbik.vic.gov.au/Explore/Sport-and-recreation/Local-sports-club-directory
- https://www.greaterdandenong.vic.gov.au/find-a-sporting-club
- https://mvcc.vic.gov.au/live/my-neighbourhood/local-sports-clubs/

## Master category coverage checklist

The app taxonomy should support all of the following categories and variants. Categories can be grouped for navigation, but the underlying sport identity should remain distinct so filters, club records, competitions, athletes and results are not incorrectly merged.

### Team and field sports
- Australian rules football (AFL)
- Baseball
- Basketball
- Cricket
- Football / soccer
- Futsal / indoor football
- Gridiron / American football
- Gaelic football and hurling
- Handball
- Hockey / field hockey
- Lacrosse
- Netball
- Rugby league
- Rugby union
- Softball
- Touch football
- Ultimate / flying disc
- Volleyball (indoor and beach)
- Water polo
- Floorball

### Racquet, cue and precision sports
- Archery (target and field disciplines)
- Golf
- Badminton
- Tennis
- Padel
- Beach tennis
- Table tennis
- Squash and racquetball
- Billiards and snooker
- Pool / eight-ball
- Darts
- Bowls
- Tenpin bowling
- Croquet and gateball
- Petanque / boules
- Bocce

### Athletics, endurance and multi-discipline
- Sport climbing (lead, boulder and speed)
- Skipping / jump rope
- Athletics / track and field
- Road running and cross-country
- Marathon and trail running
- Triathlon and multisport
- Modern pentathlon
- Orienteering
- Biathlon
- Race walking
- Weightlifting
- Powerlifting

### Cycling and wheeled sports
- Road cycling
- Track cycling
- BMX racing and freestyle
- Mountain biking
- Para-cycling
- Skateboarding
- Roller sports
- Ice racing

### Aquatic, paddle and coastal sports
- Swimming
- Artistic swimming
- Diving
- Surfing
- Surf lifesaving
- Canoeing and kayaking
- Dragon boat
- Rowing
- Sailing / yachting
- Kiteboarding
- Water skiing
- Wakeboarding
- Underwater sports (including underwater hockey where locally governed)
- Angling / fishing as a community-club discovery category, clearly distinguished from ASC-recognised sport status where relevant

### Combat and martial arts
- Boxing
- Wrestling
- Judo
- Karate
- Taekwondo
- Jujitsu / Brazilian jiu-jitsu (keep styles distinguishable)
- Kendo
- Fencing
- Kung fu / wushu
- Muaythai
- Kickboxing
- Traditional martial arts variants

### Gymnastics, dance and judged / artistic sports
- Artistic gymnastics
- Rhythmic gymnastics
- Trampoline
- Calisthenics
- DanceSport
- Cheerleading
- Artistic swimming (also cross-listed under aquatic sports)

### Equestrian and animal / rural sports
- Equestrian disciplines
- Pony club
- Para-equestrian
- Polocrosse
- Polo
- Campdraft
- Rodeo / affiliated local disciplines where recognised and verifiable
- Woodchopping

### Motor, air, snow and specialist sports
- Motor sport
- Motorcycling
- Gliding
- Parachuting
- Aviation sport disciplines
- Shooting
- Curling
- Ice hockey
- Ice skating
- Snow sports / skiing / snowboarding
- Disabled winter sport

### Inclusive, adaptive and community participation
- Para-sport and disability sport
- Para-athletics, para-swimming and para-cycling pathways
- Wheelchair tennis
- Wheelchair rugby
- Wheelchair basketball
- Wheelchair rugby
- Wheelchair tennis
- Boccia
- Goalball
- Blind sports
- Deaf sports
- Special Olympics pathways
- Transplant sport
- Riding for the disabled
- Inclusive community and modified sport programs

This is a practical product taxonomy, not a legal or exhaustive statement of ASC recognition. Add emerging or locally governed sports through a reviewed taxonomy change rather than silently dropping them.

## Coverage dimensions required for every sport

For each category, work through the same product and data checklist:

1. **Identity:** canonical sport name, aliases, variants, governing body, state association and recognition status (where applicable).
2. **Discover:** clubs, associations, venues, participation programs and council directory sources across Australia.
3. **Competitions:** leagues, tournaments, fixtures, ladders, draws and season metadata where official data exists.
4. **People:** athletes, teams, coaches, officials and volunteers, subject to consent and reliable public sources.
5. **Results:** scores, results, records and statistics only from verified sources.
6. **News and media:** official announcements, articles, photos and video with appropriate rights and attribution.
7. **Participation:** age groups, junior/senior, women/girls, mixed, masters, para/inclusive, beginner and social options where the source provides them.
8. **Governance and safety:** links to official policies, safeguarding, integrity and registration information; do not present the app as certifying a club.
9. **Data quality:** source URL, source organisation, date checked, location evidence, duplicate/alias review, and a clear unknown state for missing fields.
10. **Update readiness:** record whether data is static, manually maintained, API-supported, or licensed for live use. Do not label a feed live until a working endpoint, contract/rights and coverage have been confirmed.

## Australia-first delivery sequence

- **Pass 1 — taxonomy:** normalise sport names and variants; preserve accessibility and para-sport categories.
- **Pass 2 — national/state bodies:** map ASC NSO/NSOD entries and the relevant state/territory associations, with recognition status and official links.
- **Pass 3 — local discovery:** collect council and association club directories state by state and territory by territory; deduplicate and verify locality before import.
- **Pass 4 — competitions and data:** map official competition/results sources sport by sport; document API availability, rights, refresh frequency and coverage gaps.
- **Pass 5 — quality and launch readiness:** audit missing fields, duplicate records, stale sources, regional gaps and accessibility labels. Publish coverage status honestly.
- **Pass 6 — international expansion:** begin only after the Australia discovery scope has been reviewed and accepted.

## Important implementation rules

- Do not treat this checklist as evidence that all listed sports currently have Australian club listings in SPORTS ONE.
- Do not fabricate clubs, contacts, locations, competitions, scores, statistics or API endpoints.
- Keep sport categories available even when local listings or feeds are not yet found; show a transparent “coverage being built” state rather than hiding the sport.
- Preserve existing directory pagination, filters and read-only audit behaviour.
- Do not connect Smart Hybrid Auto-Update to a sport feed until its official endpoint, data contract, rights and error/availability behaviour are documented.
- Keep the existing feature branch / draft PR workflow. Do not merge to main without explicit user approval.
