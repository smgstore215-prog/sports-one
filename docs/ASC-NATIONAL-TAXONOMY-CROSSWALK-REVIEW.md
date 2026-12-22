# Australia Sports Taxonomy — ASC National Directory Crosswalk Review

**Status:** Read-only, first-pass taxonomy crosswalk. Not an exhaustive national governing-body register and not approval to import organisations or alter sport availability.  
**Reviewed:** 23 December 2026  
**Repository baseline reviewed:** `sports.html` exposes 140 unique searchable sport labels in 10 categories.  
**Geography:** Australia only; international Discover Sports remains unavailable.

## Purpose

Compare the existing public sport taxonomy with the Australian Sports Commission (ASC) Australian Sports Directory so future governance mapping can use evidence-backed relationships without confusing a sport label, a recognised national organisation, a state association, a club, a competition or a funding recipient.

## Primary sources

1. ASC, [Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory) — lists recognised national sporting organisations (NSOs) and national sporting organisations for people with disability (NSODs), their sport scope, recognition status, funding status and organisation category.
2. ASC, [Recognition of National Sporting Organisations](https://www.ausport.gov.au/recognition_of_national_sporting_organisations) — explains that recognition is assessed against criteria, is for a defined period, and does not automatically confer funding.
3. ASC Clearinghouse, [National Sporting Organisations](https://www.ausport.gov.au/clearinghouse/evidence/structure-of-australian-sport/nso) — explains the national-to-state relationship: NSO/Ds generally work with State Sporting Organisations (SSOs).
4. Australian Government, [About sport in Australia](https://www.infrastructure.gov.au/sport/about-sport-australia) — describes the national, state/territory and local structure.

The ASC directory is the primary source for the *recognised* NSO/NSOD set. It is not a complete census of every sport, activity, association, commercial provider or community participation pathway in Australia.

## Core interpretation rules

- Keep `recognition_status` and `funding_status` as separate attributes. A recognised but unfunded organisation remains recognised; funding is not a proxy for recognition.
- Record the ASC category as NSO or NSOD exactly as published. Do not convert a sport-specific NSOD pathway into a generic claim that every participant with disability is governed by that organisation.
- Recognition is time-bounded. Record the checked date and the published recognition period where available; re-check before asserting current status.
- A sport can operate in Australia without an ASC-recognised NSO/NSOD. Absence from this directory is not evidence that a sport, association or participation pathway does not exist.
- One organisation may cover multiple sports, disciplines or variants. Model one organisation with multiple sport relationships rather than cloning it for every label.
- A taxonomy label may map to a broader ASC sport scope (for example, a discipline under Cycling or Hockey). Preserve the label as a taxonomy concept and record the relationship as `discipline_of` or `covered_within_scope`, not as an exact-name identity match.
- Keep national affiliation separate from state recognition, state funding, local club affiliation, competition rights and live-data availability.
- Do not create canonical organisation IDs, affiliation edges or production records from this review alone.

## First-pass positive crosswalk examples

These are scope-level candidates based on the ASC directory's published sport fields, not proof that each individual discipline has a separate national body.

| SPORTS ONE taxonomy label(s) | ASC directory organisation / sport scope | Suggested relationship | Review note |
|---|---|---|---|
| American Football / Gridiron | American Football Australia — American Football | exact / alias | Verify preferred public taxonomy wording. |
| Archery; Target & Field Archery | Archery Australia Inc — Archery | exact / discipline | Avoid treating target and field variants as separate national bodies. |
| Artistic Swimming | Artistic Swimming Australia — Synchronised Swimming | alias / terminology transition | Preserve the ASC directory's published scope wording and verify the organisation's current preferred terminology. |
| Baseball | Baseball Australia — Baseball | exact | Direct scope match. |
| Athletics / Track & Field; Road Running; Cross Country; Trail Running; Marathon; Race Walking | Australian Athletics — Athletics | discipline_of | Confirm each discipline is within the current published scope before formalising. |
| Australian Rules Football | Australian Football League — Australian Football | exact / alias | Preserve the taxonomy's Australian Rules label. |
| Campdraft | National Campdraft Council of Australia — Campdraft | exact | Direct scope match; remove from the unmatched research queue. |
| Badminton | Badminton Australia — Badminton | exact | Direct scope match. |
| Basketball; Wheelchair Basketball | Basketball Australia — Basketball, Wheelchair Basketball | exact / inclusive pathway | ASC entry is an NSO; preserve the scope wording. |
| Biathlon | Biathlon Australia — Biathlon | exact | Direct scope match. |
| Billiards; Snooker | Australian Billiards & Snooker Council — Billiards & Snooker | exact / grouped | Eight Ball is separately listed. |
| Bocce | Bocce Australia — Bocce | exact | Distinct from Boccia. |
| Boccia | Boccia Australia — Boccia | exact; NSOD | Preserve the NSOD classification. |
| Bowls | Bowls Australia — Bowls | exact | Direct scope match. |
| Boxing | Boxing Australia — Boxing | exact | Direct scope match. |
| Calisthenics | Australian Calisthenic Federation — Calisthenics | exact | Direct scope match. |
| Cheerleading | Australian Cheer Union — Cheerleading | exact | Direct scope match. |
| Cricket | Cricket Australia — Cricket | exact | Direct scope match. |
| Croquet; Gateball | Croquet Australia — Croquet, Gateball | exact / grouped | One organisation covers both labels. |
| Curling | Curling Australia — Curling | exact | Direct scope match. |
| DanceSport | DanceSport Australia — DanceSport | exact | Direct scope match. |
| Darts | Darts Australia — Darts | exact | Direct scope match. |
| Deaf Sports | Deaf Sports Australia — Deaf Sports | exact; NSOD | Preserve the NSOD classification. |
| Diving | Diving Australia Ltd — Diving | exact | Direct scope match. |
| Dragon Boat | Australian Dragon Boat Federation — Dragon Boat | exact | Direct scope match. |
| Disabled Winter Sport; Skiing; Snowboarding | Disabled Wintersport Australia; Snow Australia — Disabled Wintersport, Skiing, Snowboarding | overlapping scope | Two directory organisations have related published scope. Do not infer exclusive ownership or collapse the organisations. |
| Equestrian; Para-Equestrian | Equestrian Australia — Equestrian, Equestrian - Disabled | exact / inclusive pathway | Also retain Pony Club and RDA as separate organisations/pathways. |
| Eight Ball / Pool | Australian Eight Ball Federation — Eight Ball | exact / alias | Distinguish from general billiards and snooker. |
| Fencing | Australian Fencing Federation — Fencing | exact | Direct scope match. |
| Ultimate / Flying Disc | Australian Flying Disc Association — Flying Disc | alias / exact scope | The ASC directory uses Flying Disc; confirm Ultimate as the intended taxonomy alias. |
| Floorball | Floorball Australia — Floorball | exact | Direct scope match. |
| Football / Soccer; Futsal / Indoor Football | Football Australia — Football (Soccer), Indoor Football / Futsal | exact / alias | Strong direct mapping for both labels. |
| Gaelic Football; Hurling | Australasian Gaelic Games — Gaelic Football And Hurling | exact / grouped | One national directory entry covers both. |
| Golf | Golf Australia — Golf | exact | Direct scope match. |
| Gymnastics disciplines | Gymnastics Australia Ltd — Gymnastics | discipline_of | Individual gymnastics disciplines remain taxonomy concepts, not separate national bodies on this evidence. |
| Handball | Handball Australia — Handball | exact | Direct scope match. |
| Hockey; Field Hockey | Hockey Australia — Hockey | broader_scope | Confirm whether the current directory's generic Hockey scope should be normalised to Field Hockey. |
| Ice Hockey | Ice Hockey Australia — Ice Hockey | exact | Direct scope match. |
| Ice Racing | Australian Ice Racing Inc — Ice Racing | exact | Direct scope match. |
| Ice Skating | Ice Skating Australia — Ice Skating | exact | Direct scope match. |
| Judo | Judo Australia — Judo | exact | Direct scope match. |
| Karate | Australian Karate Federation — Karate | exact | Direct scope match. |
| Jujitsu | Australian Jujitsu Federation — Jujitsu | exact | Keep Brazilian Jiu-Jitsu separate pending explicit source verification. |
| Kendo | Australian Kendo Renmei — Kendo, Iaido and Jodo | exact / grouped | Other listed disciplines are not currently separate taxonomy labels. |
| Kickboxing | WAKO Australia — Kick Boxing | exact / spelling variant | Preserve source spelling in evidence; use a canonical alias rather than rewriting source text. |
| Kiteboarding | Kiteboarding Australia — Kiteboarding | exact | Direct scope match. |
| Kung Fu / Wushu | Kung Fu Wushu Australia Ltd — Kung Fu - Wushu | exact / punctuation variant | Direct scope match. |
| Lacrosse | Lacrosse Australia — Lacrosse | exact | Direct scope match. |
| Modern Pentathlon | Modern Pentathlon Australia — Modern Pentathlon | exact | Direct scope match. |
| Motorcycling; Superbike | Motorcycling Australia Ltd — Motorcycling | broader_scope | Superbike is a discipline candidate; verify scope with the national body. |
| Motor Sport; Rally; Formula 1; IndyCar; NASCAR | Motorsport Australia — Motor Sport | broader_scope | Do not assume every international series or sanctioning body is governed by this one entry. Verify discipline-specific jurisdiction. |
| Muaythai | Muaythai Australia — Muaythai | exact | Direct scope match. |
| Netball | Netball Australia — Netball | exact | Direct scope match. |
| Orienteering | Orienteering Australia — Orienteering | exact | Direct scope match. |
| Canoeing; Kayaking | Paddle Australia — Canoeing | broader_scope | Verify kayaking is included within the current national scope and preserve both public labels if useful. |
| Petanque | Petanque Federation Australia — Petanque | exact | Direct scope match. |
| Polo | Australian Polo Federation — Polo | exact | Direct scope match. |
| Polocrosse | Polocrosse Association of Australia — Polocrosse | exact | Direct scope match. |
| Pony Club | Pony Club Australia Ltd — Pony Clubs | exact / plural variant | Distinct from Equestrian Australia. |
| Powerlifting; Weightlifting | Australian Weightlifting Federation Limited — Weightlifting | partial | Do not map Powerlifting to Weightlifting without its own authoritative evidence. |
| Rowing | Rowing Australia Ltd — Rowing | exact | Direct scope match. |
| Rugby League | Australian Rugby League Commission — Rugby League | exact | Direct scope match. |
| Rugby Union | Rugby Australia — Rugby Union | exact | Direct scope match. |
| Sailing / Yachting | Australian Sailing — Sailing / Yachting | exact | Direct scope match. |
| Shooting; Target Shooting | Shooting Australia — Shooting | broader_scope | Verify discipline coverage and applicable safety/regulatory distinctions separately. |
| Skipping / Jump Rope | Skipping Australia — Skipping | exact / alias | Direct scope match. |
| Softball | Softball Australia — Softball | exact | Direct scope match. |
| Special Olympics Pathways | Special Olympics Australia; Sport Inclusion Australia — Intellectual Impairment Sports | pathway / population scope; NSOD | Both are listed as recognised NSODs with this scope; preserve the distinct organisations and verify their roles before modelling relationships. |
| Sport Climbing | Sport Climbing Australia — Sport Climbing | exact | Direct scope match. |
| Squash | Squash Australia Ltd — Squash | exact | Direct scope match. |
| Surf Life Saving | Surf Life Saving Australia — Surf Life Saving | exact | Direct scope match. |
| Surfing | Surfing Australia — Surfing | exact | Direct scope match. |
| Swimming | Swimming Australia Ltd — Swimming | exact | Direct scope match. |
| Table Tennis | Table Tennis Australia — Table Tennis | exact | Direct scope match. |
| Taekwondo | Australian Taekwondo — Taekwondo | exact | Direct scope match. |
| Tennis; Padel; Beach Tennis | Tennis Australia — Tennis, Padel, Beach Tennis | exact / grouped | One directory entry covers all three. |
| Tenpin Bowling | Tenpin Bowling Australia Ltd — Tenpin Bowling | exact | Direct scope match. |
| Touch Football | Touch Football Australia — Touch | exact / alias | Direct scope match. |
| Transplant Sport | Transplant Australia — Transplant | pathway / population scope | Preserve NSOD classification and the distinct pathway nature. |
| Triathlon | AusTriathlon — Triathlon | exact | Direct scope match. |
| Underwater Sports | Australian Underwater Federation — Underwater Sports | exact | Direct scope match. |
| Volleyball | Volleyball Australia — Volleyball | exact | Beach Volleyball should be checked as a discipline under the national scope. |
| Wakeboarding; Water Skiing | Waterski & Wakeboard Australia — Wakeboard, Water Skiing | exact / grouped | One organisation covers both labels. |
| Water Polo | Water Polo Australia Limited — Water Polo | exact | Direct scope match. |
| Wheelchair Rugby | Paralympics Australia; Wheelchair Rugby Australia — Wheelchair Rugby | overlapping scope | Two relevant recognised directory entries; preserve both and verify roles/relationship before linking. |
| Wrestling | Wrestling Australia Inc — Wrestling | exact | Direct scope match. |
| Blind Sports; Goalball | Blind Sports Australia — Blind Sports, Goalball | exact / grouped; NSOD | Preserve NSOD classification. |
| Disability / Para-Sport | Disability Sports Australia; Paralympics Australia; other NSODs | umbrella / pathway | Not a single sport-to-body mapping. Model sport-specific pathways separately. |
| Riding for the Disabled | Riding for the Disabled Association of Australia — Equestrian - Disabled | exact / pathway; NSOD | Distinct organisation from Equestrian Australia. |
| Para-Cycling; Road Cycling; Track Cycling; BMX; Mountain Biking | AusCycling — Cycling, BMX, Mountain Bike | broader_scope | Verify current discipline scope and para-cycling relationship before creating edges. |
| Roller Sports; Inline Speed Skating; Skateboarding | Skate Australia Inc — Roller Sports, Skate | broader_scope | Confirm which sub-disciplines fall within the current published scope. |

## Labels requiring additional primary-source research

The following taxonomy labels were not confidently mapped to a distinct ASC directory sport scope in this first pass, or require a separate discipline/role check. This is a research queue, **not** a claim that no Australian governing organisation exists. The ASC directory audit has already identified positive matches for Baseball, Campdraft, Flying Disc, Karate and Triathlon; those are included above:

- Racquetball; Beach Volleyball (confirm whether it is explicitly included within Volleyball Australia's current scope).
- Road Running, Cross Country, Trail Running, Marathon and Race Walking (discipline coverage under Athletics needs confirmation).
- Powerlifting; Brazilian Jiu-Jitsu; Traditional Martial Arts; Kickboxing (WAKO scope); target disciplines under Shooting.
- Trampoline, Rhythmic Gymnastics, Artistic Gymnastics and Acrobatic Gymnastics (discipline coverage under Gymnastics).
- Rodeo; Woodchopping; Horse Racing.
- Gliding; Parachuting; Aviation Sports; Drone Racing.
- Wheelchair Tennis; Wheelchair Rugby (overlapping entries); Blind Sports; Deaf Sports; Inclusive & Modified Sport.
- Esports; Roller Sports; BMX Racing & Freestyle; Para-Cycling; Mountain Biking; Inline Speed Skating.
- Angling / Fishing Clubs; Modern recreational or traditional activities that may be represented by a state association, peak body or participation provider rather than a recognised ASC NSO/NSOD.

Before a candidate is marked as mapped, check the national organisation's own scope statement and, where relevant, the international federation or state association source. The ASC directory alone may be insufficient to decide whether a niche discipline is included within a broader organisation's remit.

## Suggested crosswalk data shape

Keep the taxonomy concept separate from the organisation and the evidence record. Suggested relationship fields:

- `sport_taxonomy_key`: existing SPORTS ONE taxonomy key/label; do not rename it in this review.
- `organisation_name_source_exact`: exact name from the ASC directory.
- `organisation_type`: ASC's published NSO or NSOD category.
- `recognition_status`: exact published recognition value.
- `funding_status`: exact published funding value, independent of recognition.
- `asc_sport_scope_source_exact`: exact sport/scope string from the directory.
- `relationship_type`: `exact`, `alias`, `discipline_of`, `broader_scope`, `overlapping_scope`, or `pathway`.
- `source_url`, `observed_at`, `checked_at`, `recognition_period` (when available), `source_rights_status`, `reviewer`, `verification_state`.
- `verification_state`: remain `candidate` until the organisation's own source and any required state-level source have been checked.

## Recommended next validation sequence

1. Capture the ASC directory's current row set with a dated, source-linked snapshot and confirm whether its page exposes an effective date or recognition-period metadata.
2. Check each candidate organisation's own official website for its current sport scope, official name, and state/territory structure.
3. Review overlapping and umbrella scopes first: cycling, hockey, gymnastics, athletics, motor sport, disability/para pathways, winter sport and wheelchair rugby.
4. Cross-check each state/territory organisation against the jurisdiction's official recognition or funding source. Do not infer state recognition from national affiliation.
5. Record source reuse rights before copying organisation details into the repository's operational data.
6. Produce a machine-checkable reviewed crosswalk and CI test only after the human identity/relationship review is complete.

## Change boundary

This review is documentation only. No taxonomy labels, clubs, organisation records, canonical IDs, affiliations, provider endpoints, D1 records or production data were changed. Discover Sports remains Australia-only. No deployment, payment activation or live feed activation was performed.
