# SPORTS ONE — Victoria state sport governance research register

**Research snapshot:** 22 December 2026  
**Geographic scope:** Victoria, Australia  
**Primary source:** [Sport and Recreation Victoria — State Sporting Associations](https://sport.vic.gov.au/our-sector/state-sporting-associations)  
**Related source:** [Sport and Recreation Victoria — State sport and active recreation bodies](https://sport.vic.gov.au/our-sector/state-sport-and-active-recreation-bodies)

## Purpose and data rules

This is a source-backed research register to help SPORTS ONE map state-level sport governance before importing club affiliations or competition data. It records organisations and sport relationships published by Sport and Recreation Victoria (SRV); it is not a complete directory of every association, league, club or provider in Victoria.

SRV describes a State Sporting Association (SSA) as the pre-eminent governing body for a sport in Victoria. Its published directory includes links to the listed organisations, but in some cases the link points to a national rather than Victoria-specific website. Therefore:

- Treat the SRV page as the source for the fact that a body is listed in its recognised SSA directory.
- Open and verify the destination website before storing a direct organisation URL in production data.
- Do not infer that every club playing a sport is affiliated with the listed body.
- Do not treat an NSO, NSOD, SSA, regional sports assembly, disability sport organisation, league and club as interchangeable organisation types.
- Keep recognition, funding, membership, affiliation and data-feed availability as separate fields.
- Recheck the live SRV source before production publication; the source may change.

## State Sporting Associations listed by SRV

The sport-to-body relationships below are transcribed from the SRV State Sporting Associations directory. Multiple bodies may be shown for one sport where the official directory lists distinct pathways or disciplines.

| Sport / discipline | Organisation name(s) shown by SRV | Mapping notes |
|---|---|---|
| Athletics | Athletics Victoria; Little Athletics Victoria | Keep athletics and Little Athletics as linked but distinct participation pathways. |
| Archery | Archery Victoria | State body listing. |
| Artistic swimming | Artistic Swimming Victoria | Discipline-specific body. |
| Australian football | AFL Victoria | State sport body. |
| Badminton | Badminton Victoria | State body listing. |
| Baseball | Baseball Victoria | State body listing. |
| Basketball | Basketball Victoria | State body listing. |
| Biathlon | Biathlon Australia | SRV directory link points to a national organisation; do not relabel it as a Victoria-only entity. |
| Billiards and snooker | Victorian Billiards and Snooker Association | Preserve billiards and snooker discipline aliases. |
| Bocce | Bocce Federation of Victoria | State body listing. |
| Bowls | Bowls Victoria | State body listing. |
| Boxing | Boxing Victoria | State body listing; check the relevant combat-sport regulatory context separately. |
| Calisthenics | Calisthenics Victoria | State body listing. |
| Climbing | Sport Climbing Victoria | Sport climbing discipline. |
| Cricket | Cricket Victoria | State body listing. |
| Croquet | Croquet Victoria | State body listing. |
| Cycling | AusCycling | SRV link is to a national body; model Victorian participation and club pathways separately. |
| DanceSport | DanceSport Victoria | Preserve DanceSport as a distinct judged/dance discipline. |
| Darts | Darts Victoria | State body listing. |
| Diving | Diving Victoria | State body listing. |
| Dragon boat | Dragon Boat Victoria | State body listing. |
| Eight ball | Pool Victoria | Preserve eight-ball / pool aliases. |
| Equestrian | Equestrian Victoria | State body listing. |
| Fencing | Fencing Victoria | State body listing. |
| Flying disc | Ultimate Victoria | Includes flying-disc / ultimate pathway; validate other disc disciplines separately. |
| Football (soccer) and futsal | Football Victoria | Keep outdoor football and futsal as distinct searchable disciplines. |
| Gliding | Victorian Soaring Association | Air sport pathway. |
| Golf | Golf Victoria | State body listing. |
| Gridiron | Gridiron Victoria | American football / gridiron pathway. |
| Gymnastics | Gymnastics Victoria | Multiple gymnastics disciplines may sit under this body. |
| Handball | Handball Victoria | State body listing. |
| Hang gliding and paragliding | Victorian Hang Gliding and Paragliding Association | Preserve both air-sport disciplines. |
| Hockey | Hockey Victoria | Field hockey pathway. |
| Ice sports | Ice Sports Victoria | Verify individual ice disciplines and affiliated bodies separately. |
| Judo | Judo Victoria | State body listing. |
| Karate | Karate Victoria | State body listing. |
| Kendo | Victorian Kendo Renmei | Kendo pathway. |
| Kiteboarding | Kiteboarding Australia | SRV link points to a national organisation; do not relabel it as a Victoria-only entity. |
| Kung Fu | Kung Fu Wushu | Verify exact Victorian organisation identity and current official site before production import. |
| Lacrosse | Lacrosse Victoria | State body listing. |
| Life saving | Life Saving Victoria | Distinguish surf life saving and pool/lifesaving sport disciplines where relevant. |
| Modern pentathlon | Modern Pentathlon Victoria | State body listing. |
| Motorsport | Motorsport Australia | National body linked from SRV; motor sport disciplines require separate taxonomy records. |
| Motorcycling | Motorcycling Victoria | State body listing. |
| Netball | Netball Victoria | State body listing. |
| Orienteering | Orienteering Victoria | State body listing. |
| Outrigger canoe racing | Australian Outrigger Canoe Racing Association — Southern States | Regional jurisdiction wording should be retained; verify current Victorian remit. |
| Parachuting | Australian Parachute Federation | National body linked from SRV. |
| Paddle sports | PaddleVic | Preserve canoe, kayak and paddle disciplines separately. |
| Polo | Victorian Polo Association | State body listing. |
| Polocrosse | Polocrosse Victoria | State body listing. |
| Pony Club | Pony Club Victoria | Keep pony club participation separate from general equestrian club records. |
| Power boat racing | Australian Power Boat Association | National association link; verify Victorian clubs/events separately. |
| Roller sports | Skate Victoria | Preserve roller and inline disciplines separately. |
| Rowing | Rowing Victoria | State body listing. |
| Rugby league | NRL Victoria | State pathway. |
| Rugby union | Rugby Victoria | State pathway. |
| Sailing | Australian Sailing — Victoria | Victorian regional branch of national organisation. |
| Shooting | Victorian Amateur Pistol Association; Victorian Clay Target Association; Target Rifle Victoria | Do not collapse distinct shooting disciplines or governing bodies. |
| Skateboarding | Victorian Skateboarding Association | Distinct from the broader roller-sports pathway. |
| Snowsports | Snow Australia | National body linked from SRV; retain Victorian participation pathway and venue coverage separately. |
| Softball | Softball Victoria | State body listing. |
| Squash | Squash and Racquetball Victoria | Preserve squash and racquetball aliases. |
| Surfing | Surfing Victoria | State body listing. |
| Swimming | Swimming Victoria | State body listing. |
| Table tennis | Table Tennis Victoria | State body listing. |
| Taekwondo | Australian Taekwondo Victoria | Victorian branch/pathway of national organisation. |
| Tennis | Tennis Victoria | Preserve tennis, padel and beach-tennis links only where the relevant governing scope is verified. |
| Tenpin bowling | Tenpin Bowling Association of Victoria | State body listing. |
| Touch | Touch Football Victoria | State body listing. |
| Triathlon | Triathlon Victoria | State body listing. |
| Underwater hockey | Victorian Underwater Hockey Commission | Distinct underwater discipline. |
| Volleyball | Volleyball Victoria | Preserve indoor and beach volleyball disciplines. |
| Water polo | Water Polo Victoria | State body listing. |
| Waterski and wakeboard | Victorian Water Ski Association | Verify the current organisation name and discipline remit before production import. |
| Weightlifting | Victorian Weightlifting Association | State body listing. |
| Wheelchair rugby | Wheelchair Rugby Australia | National body link; map Victorian participation separately. |
| Wrestling | Victorian Wrestling Association | State body listing. |

## Other state sport and active recreation bodies

SRV maintains a separate directory of state sport and active recreation bodies. These should not automatically be typed as SSAs. The official directory groups them into recreation organisations, disability sporting organisations and other sector bodies.

### State recreation organisations
- Bushwalking Victoria
- Field and Game Australia
- Sporting Shooters Association of Australia (Victoria)
- VRFish

### Disability sporting organisations
- Blind Sports and Recreation Victoria
- Deaf Sports and Recreation Victoria
- Disability Sport and Recreation
- Disabled Wintersport Australia
- Paralympics Australia — Victoria
- Special Olympics Victoria
- Sport Inclusion Australia, Victorian Branch

### Other sport and recreation bodies
- Active Education Australia
- Aquatics and Recreation Victoria
- AUSactive
- Australian Camps Association (including People Outdoors)
- Esports Australia
- UniSport Australia
- Bicycle Network
- Centre for Multicultural Youth
- Council of the Ageing
- Disability Sport Victoria
- Indoor Sports Victoria
- Maccabi Victoria
- Outdoors Victoria
- Parks and Leisure Australia, Victorian Branch
- Play Australia
- Proud 2 Play
- Reclink Australia
- Riding for the Disabled Association of Victoria
- School Sport Victoria
- SCOPE
- Sports Medicine Australia
- Vicsport
- Victoria Walks
- Victorian Aboriginal Community Services Association Ltd (VACSAL)
- Victorian Commonwealth Games Association
- Victorian Olympic Advisory Committee
- YMCA

These organisations may be valuable discovery, inclusion, recreation, education or sector partners. Assign a precise organisation type and role rather than presenting every entry as the governing body for a sport.

## Recommended SPORTS ONE organisation data model

Each organisation record should support:

- `organisation_id` — stable internal identifier.
- `display_name` and `known_as` — canonical name and verified aliases.
- `organisation_type` — NSO, NSOD, SSA, state sport/recreation body, regional sports assembly, league, association, club, provider or other.
- `jurisdiction` — Australia, state/territory, region or local government area.
- `sport_ids` — one or more canonical sport/discipline identifiers.
- `official_website` — only after checking the destination link.
- `source_url`, `source_checked_at`, `source_owner`.
- `recognition_status`, `recognition_period`, `funding_status` — optional and sourced independently; never infer from directory inclusion.
- `affiliation_evidence` — source proving a club or league relationship; absence means unknown, not unaffiliated.
- `data_feed_status` — not assessed, source found, contract required, approved, integrated, monitored or retired.
- `verification_status` — research-only, source-verified, contact-verified or production-approved.

## Australia-wide state and territory work queue

| Jurisdiction | Status | Next source-led work |
|---|---|---|
| Victoria | Initial official SSA and sector-body register documented here | Verify destination URLs, add stable IDs, then map regional associations and club-finder sources. |
| New South Wales | Initial recognised SSO/SSOD register documented in [NSW state sport governance register](NSW-STATE-SPORT-GOVERNANCE-REGISTER.md) | Verify organisation identities and destination URLs; then map regional associations, clubs and competition sources. |
| Queensland | Not yet mapped in this register | Identify state sport organisation register and regional association sources. |
| South Australia | Not yet mapped in this register | Identify official state sport body register and local club pathways. |
| Western Australia | Not yet mapped in this register | Identify official state sport association register and regional pathways. |
| Tasmania | Not yet mapped in this register | Identify state sport organisation sources and island/regional pathways. |
| Australian Capital Territory | Not yet mapped in this register | Identify ACT sport and recreation governing-body sources. |
| Northern Territory | Not yet mapped in this register | Identify NT sport and recreation organisation sources, including remote community pathways. |

## Official references

- [Sport and Recreation Victoria — State Sporting Associations](https://sport.vic.gov.au/our-sector/state-sporting-associations)
- [Sport and Recreation Victoria — State sport and active recreation bodies](https://sport.vic.gov.au/our-sector/state-sport-and-active-recreation-bodies)
- [Sport and Recreation Victoria — Recognition process for State Sporting Associations](https://sport.vic.gov.au/our-sector/recognition-process-for-state-sporting-associations)
- [VicSport — Current Members](https://www.vicsport.com.au/membership/current-members) — supplementary cross-check, not a substitute for SRV recognition status.
- [Australian Sports Commission — Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory)
- [Australian Sports Commission — National Sporting Organisations](https://www.ausport.gov.au/clearinghouse/evidence/structure-of-australian-sport/nso)

## Product coverage status

This register establishes an initial source-backed Victoria governance map. It does **not** mean that all listed organisations have been contacted, that their clubs have been imported, that all clubs are affiliated, or that competitions/live feeds are available. Club discovery, competition calendars, results, people profiles and live data each require their own source, rights and verification work.


## Preliminary national sport crosswalk — candidate references only

**Cross-check date:** 22 December 2026  
**National reference:** [ASC Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory)

The table connects sport names in the SRV SSA directory to potential national organisations listed by the ASC. These are **sport-alignment candidates**, not verified affiliation records. The ASC directory establishes the listed national organisation's recognition and sport scope; it does not establish that a particular Victorian organisation is its member, branch, state affiliate or legal subsidiary. Confirm each relationship from current evidence published by both organisations (or written confirmation) before assigning an affiliation edge in SPORTS ONE.

| SRV-listed Victorian organisation | Sport alignment | Potential ASC national reference | Relationship status |
|---|---|---|---|
| Athletics Victoria | Athletics | Australian Athletics | Candidate only |
| Little Athletics Victoria | Little Athletics | Australian Athletics (sport-level reference; distinct pathway) | Candidate only; pathway needs separate confirmation |
| Archery Victoria | Archery | Archery Australia Inc | Candidate only |
| Artistic Swimming Victoria | Artistic swimming | Artistic Swimming Australia | Candidate only |
| AFL Victoria | Australian football | Australian Football League | Candidate only |
| Badminton Victoria | Badminton | Badminton Australia | Candidate only |
| Baseball Victoria | Baseball | Baseball Australia | Candidate only |
| Basketball Victoria | Basketball | Basketball Australia | Candidate only |
| Biathlon Australia | Biathlon | Biathlon Australia | Same national organisation appears in SRV link; Victorian operating/branch status not established here |
| Victorian Billiards and Snooker Association | Billiards and snooker | Australian Billiards & Snooker Council | Candidate only |
| Bocce Federation of Victoria | Bocce | Bocce Australia | Candidate only |
| Bowls Victoria | Bowls | Bowls Australia | Candidate only |
| Boxing Victoria | Boxing | Boxing Australia | Candidate only |
| Calisthenics Victoria | Calisthenics | Australian Calisthenic Federation | Candidate only |
| Sport Climbing Victoria | Sport climbing | Sport Climbing Australia | Candidate only |
| Cricket Victoria | Cricket | Cricket Australia | Candidate only |
| Croquet Victoria | Croquet | Croquet Australia | Candidate only |
| AusCycling | Cycling, BMX and mountain bike | AusCycling | National body listed by SRV; do not create a separate Victorian legal entity without evidence |
| DanceSport Victoria | DanceSport | DanceSport Australia | Candidate only |
| Darts Victoria | Darts | Darts Australia | Candidate only |
| Diving Victoria | Diving | Diving Australia Ltd | Candidate only |
| Dragon Boat Victoria | Dragon boat | Australian Dragon Boat Federation | Candidate only |
| Pool Victoria | Eight ball / pool | Australian Eight Ball Federation | Candidate only |
| Equestrian Victoria | Equestrian | Equestrian Australia | Candidate only |
| Fencing Victoria | Fencing | Australian Fencing Federation | Candidate only |
| Ultimate Victoria | Flying disc / ultimate | Australian Flying Disc Association | Candidate only |
| Football Victoria | Football (soccer) and futsal | Football Australia | Candidate only |
| Golf Victoria | Golf | Golf Australia | Candidate only |
| Gridiron Victoria | American football / gridiron | American Football Australia | Candidate only |
| Gymnastics Victoria | Gymnastics | Gymnastics Australia Ltd | Candidate only |
| Handball Victoria | Handball | Handball Australia | Candidate only |
| Hockey Victoria | Hockey | Hockey Australia | Candidate only |
| Judo Victoria | Judo | Judo Australia | Candidate only |
| Karate Victoria | Karate | Australian Karate Federation | Candidate only |
| Victorian Kendo Renmei | Kendo | Australian Kendo Renmei | Candidate only |
| Kiteboarding Australia | Kiteboarding | Kiteboarding Australia | National body listed by SRV; Victorian operating/branch status not established here |
| Kung Fu Wushu | Kung fu / wushu | Kung Fu Wushu Australia Ltd | Candidate only; verify exact state entity identity |
| Lacrosse Victoria | Lacrosse | Lacrosse Australia | Candidate only |
| Modern Pentathlon Victoria | Modern pentathlon | Modern Pentathlon Australia | Candidate only |
| Motorsport Australia | Motor sport | Motorsport Australia | National body listed by SRV; do not create a separate Victorian legal entity without evidence |
| Motorcycling Victoria | Motorcycling | Motorcycling Australia Ltd | Candidate only |
| Netball Victoria | Netball | Netball Australia | Candidate only |
| Orienteering Victoria | Orienteering | Orienteering Australia | Candidate only |
| Australian Parachute Federation | Parachuting | No direct sport match in the ASC directory snapshot | National/state role and recognition require separate source review |
| PaddleVic | Canoe / kayak / paddle sports | Paddle Australia | Candidate only |
| Victorian Polo Association | Polo | Australian Polo Federation | Candidate only |
| Polocrosse Victoria | Polocrosse | Polocrosse Association of Australia | Candidate only |
| Pony Club Victoria | Pony club | Pony Club Australia Ltd | Candidate only |
| Skate Victoria | Roller sports / skate | Skate Australia Inc | Candidate only; skateboarding relationship needs separate confirmation |
| Rowing Victoria | Rowing | Rowing Australia Ltd | Candidate only |
| NRL Victoria | Rugby league | Australian Rugby League Commission | Candidate only |
| Rugby Victoria | Rugby union | Rugby Australia | Candidate only |
| Australian Sailing — Victoria | Sailing | Australian Sailing | SRV identifies Victorian pathway; verify current branch/constitution evidence |
| Snow Australia | Snowsports | Snow Australia | National body listed by SRV; Victorian operating/branch status not established here |
| Softball Victoria | Softball | Softball Australia | Candidate only |
| Squash and Racquetball Victoria | Squash | Squash Australia Ltd | Candidate only; racquetball scope needs separate confirmation |
| Surfing Victoria | Surfing | Surfing Australia | Candidate only |
| Swimming Victoria | Swimming | Swimming Australia Ltd | Candidate only |
| Table Tennis Victoria | Table tennis | Table Tennis Australia | Candidate only |
| Australian Taekwondo Victoria | Taekwondo | Australian Taekwondo | Candidate only; branch status requires direct evidence |
| Tennis Victoria | Tennis | Tennis Australia | Candidate only; padel/beach tennis scope needs separate confirmation |
| Tenpin Bowling Association of Victoria | Tenpin bowling | Tenpin Bowling Australia Ltd | Candidate only |
| Touch Football Victoria | Touch | Touch Football Australia | Candidate only |
| Triathlon Victoria | Triathlon | AusTriathlon | Candidate only |
| Volleyball Victoria | Volleyball | Volleyball Australia | Candidate only |
| Water Polo Victoria | Water polo | Water Polo Australia Limited | Candidate only |
| Victorian Water Ski Association | Waterski and wakeboard | Waterski & Wakeboard Australia | Candidate only |
| Victorian Weightlifting Association | Weightlifting | Australian Weightlifting Federation Limited | Candidate only |
| Wheelchair Rugby Australia | Wheelchair rugby | Wheelchair Rugby Australia (ASC NSOD listing) | National body listed by SRV; Victorian local delivery/branch status not established here |
| Victorian Wrestling Association | Wrestling | Wrestling Australia Inc | Candidate only |

### Inclusion and relationship safeguards

- A candidate row is not an affiliation edge. Store it as a research suggestion with relationship_status=unverified.
- Do not infer membership, branch status, delegated authority, legal identity or exclusivity from a shared sport label.
- Some SRV entries link directly to national organisations. Preserve the national organisation as the entity unless a distinct Victorian legal body or branch is evidenced.
- Where one Victorian body covers several disciplines, create separate sport links only after confirming its actual remit.
- NSOD and inclusive pathways must remain separate where their governance, membership or competition structures differ. A mainstream NSO sport match is not a substitute for an NSOD relationship check.
- Before production use, capture the exact source page, destination URL, date checked, evidence excerpt, reviewer and verification state for each relationship.
