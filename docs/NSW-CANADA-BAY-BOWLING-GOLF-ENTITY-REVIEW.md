# NSW — Canada Bay bowling, golf and dragon-boat entity review

**Review date:** 22 December 2026  
**Scope:** Council-listed Canada Bay candidates that may represent clubs, venues, trading names or umbrella organisations. This is a source reconciliation note, not an import approval.

## Official council evidence

- City of Canada Bay, [2026 community directory](https://www.canadabay.nsw.gov.au/sites/default/files/2026%20directory%20for%20web.pdf): lists Concord Bowlo at 1A Clermont Avenue with a Canada Bay Club web path; The Home Grounds — Five Dock Bowling Club at 20B Barnstaple Road; Greenlees Park Bowling Club at 14 Ian Parade with a Briars Sports email; Dragon Sports Association and DSA Dragon Boat Club at Uhrs Point Reserve with dsadragon.org; and the three golf clubs.
- City of Canada Bay, [Clubs & leisure groups](https://www.canadabay.nsw.gov.au/lifestyle/sports-and-recreation/clubs-societies-and-social-leisure-groups): lists Barnwell Park Golf Club Ltd, Canada Bay Club, Massey Park Golf Club Ltd and Sydney Rowing Club.
- City of Canada Bay, [Golf courses](https://www.canadabay.nsw.gov.au/community/community-services/golf-courses): identifies Barnwell Park Golf Club Ltd at the Barnwell Park course and provides Massey Park Golf Club membership details.
- City of Canada Bay, [2026 tenders](https://www.canadabay.nsw.gov.au/business/opportunities/tenders): separately describes the 2026 tender for management and operation of Barnwell Park Golf Course and Pro Shop. This reinforces that the course, club and course-management contractor must not be conflated.

## Entity reconciliation

| Council display name(s) | What the council evidence establishes | Safe treatment pending primary-source verification |
|---|---|---|
| Concord Bowling Club / Concord Bowlo | The 2026 directory uses Concord Bowlo and points to a Canada Bay Club URL path. | Strong alias/operational relationship lead, but not proof of legal ownership. Keep one provisional bowling candidate; verify the operator and legal entity before import. |
| Five Dock Bowling Club / The Home Grounds — Five Dock Bowling Club | The 2026 directory uses the latter display name at the same Five Dock address. | Treat as one provisional candidate, not two. Legal operator and current official web identity remain unverified in council material. |
| Greenlees Park Bowling Club | The 2026 directory gives the same Briars Sports contact email used for Briars sport activities. | Retain as a bowling candidate; note shared contact/administrative channel. Do not assume legal identity with Briars Sports or its hockey, netball, rugby and cricket programs. |
| Barnwell Park Golf Club / Barnwell Park Golf Course | Council identifies Barnwell Park Golf Club Ltd as a club established at the course; a separate 2026 tender concerns course and pro-shop management. | Club is the candidate sports entity; course is a venue and its management contractor is a separate role. Do not create club duplicates for the facility/operator. |
| Concord Golf Club Ltd / Concord Golf Club Bowling Club | Council's leisure and 2026 directory identify Concord Golf Club Ltd; its sports-club listing also uses the phrase Concord Golf Club Bowling Club. | Resolve whether the bowling wording denotes a section, facility or distinct organisation using the club's own official material. Do not create a second golf club from the bowling label. |
| Massey Park Golf Club Ltd / Massey Park Golf Club | Council uses both legal-style and shortened display names at Ian Parade; the golf-course page refers to membership through the club. | Treat as one provisional candidate; keep course/facility separate. Confirm legal name from the club's own source or registry. |
| Sydney Dragon Boat Association / Dragon Sports Association / DSA Dragon Boat Club | The council's 2026 directory groups Dragon Sports Association and DSA Dragon Boat Club at Uhrs Point Reserve; the council sports-club page separately names Sydney Dragon Boat Association. | Relationship is unresolved. Compare official domains, incorporation details and contacts before aliasing or creating separate canonical entities. The council listing alone does not establish they are the same organisation. |
| FFB Dragon Boat Club | Council's leisure listing separately names this club at Drummoyne. | Candidate only; establish current official identity and relationship to DSA/Sydney Dragon Boat Association before import. |

## Duplicate-screen limitation

PR #36 recorded a literal case-insensitive substring screen of 51 candidate names against `clubs.html`. No literal strings were found, but this does not establish zero duplicates. Shortened display names, legal suffixes, aliases, parent operators, shared contacts and facility/club distinctions require structured entity-level comparison.

## Required next steps before import

1. Compare all existing directory records by normalized name, alias, sport, suburb, address, domain, phone, email and source.
2. Verify the unresolved Concord Golf Club bowling label and dragon-boat identities from the organisations' own authoritative materials or official registry records.
3. Verify current operating venue and Canada Bay LGA footprint; a council directory address alone does not prove a club's full geographic footprint.
4. Verify source reuse rights and current operating status. Leave unsupported fields blank.
5. Keep associations, facilities, programs, course operators and club entities as distinct entity types where evidence supports that distinction.

**Data safety:** Documentation-only. No club records or public counts changed, no canonical IDs or affiliation edges created. Australia-only discovery preserved. No production deployment or remote D1 activation.
