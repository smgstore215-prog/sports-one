# NSW — Canada Bay bowling, golf and dragon-boat entity review

**Review date:** 22 December 2026  
**Scope:** Council-listed Canada Bay candidates that may represent clubs, venues, trading names or umbrella organisations. This is a source reconciliation note, not an import approval.

## Official evidence reviewed

- City of Canada Bay, [2026 community directory](https://www.canadabay.nsw.gov.au/sites/default/files/2026%20directory%20for%20web.pdf): lists Concord Bowlo; The Home Grounds — Five Dock Bowling Club; Greenlees Park Bowling Club; Dragon Sports Association / DSA Dragon Boat Club; and the golf clubs.
- City of Canada Bay, [Find a sports club](https://www.canadabay.nsw.gov.au/lifestyle/sports-and-recreation/find-a-sports-club): lists Concord Bowling Club, Five Dock Bowling Club, Greenlees Park Bowling Club, Concord Golf Club Bowling Club and FFB Dragon Boat Club among other entries.
- City of Canada Bay, [Clubs & leisure groups](https://www.canadabay.nsw.gov.au/lifestyle/sports-and-recreation/clubs-societies-and-social-leisure-groups): lists Barnwell Park Golf Club Ltd, Canada Bay Club and Massey Park Golf Club Ltd.
- City of Canada Bay, [Golf courses](https://www.canadabay.nsw.gov.au/community/community-services/golf-courses): identifies Barnwell Park Golf Club Ltd at the Barnwell Park course and provides Massey Park Golf Club membership details.
- City of Canada Bay, [2026 tenders](https://www.canadabay.nsw.gov.au/business/opportunities/tenders): separately describes a tender for management and operation of Barnwell Park Golf Course and Pro Shop; course, club and course-management contractor are distinct concepts.
- Canada Bay Club, [privacy policy](https://canadabayclub.com.au/privacy-policy/): identifies Western Suburbs Soccer; Sports & Community Club Limited (ABN 65 000 430 491) as operating under the registered business names Canada Bay Club and Club Concord (“Concord Bowlo”).
- Canada Bay Club, [2020/21 annual report](https://canadabayclub.com.au/wp-content/uploads/2022/03/2021-Annual-Report.pdf): records that Concord Bowling Club amalgamated with the Club in December 2020, with assets transferred and existing Concord Bowling Club members transferred as Canada Bay Club members.
- Canada Bay Club, [Concord Bowling Club page](https://canadabayclub.com.au/concord-bowlo/): currently presents Concord Bowling Club under the Canada Bay Club website.
- Concord Golf Club, [official about page](https://www.concordgolfclub.com.au/cms/about/): describes the organisation as a golf club established in 1899, with its course and clubhouse at Majors Bay Road, Concord.
- FFB Dragon Boat Club, [official site](https://www.ffbdbc.com.au/): identifies FFB as a Drummoyne dragon boat club and publishes its current contact details and address. Dragon Boat NSW also lists FFB as a club.

## Entity reconciliation

| Council display name(s) | What the evidence establishes | Safe treatment |
|---|---|---|
| Concord Bowling Club / Concord Bowlo / Club Concord | Canada Bay Club's privacy policy identifies Club Concord (“Concord Bowlo”) as a registered business name of Western Suburbs Soccer; Sports & Community Club Limited. Its 2020/21 annual report records the December 2020 amalgamation with Concord Bowling Club. | Treat historical Concord Bowling Club and current Concord Bowlo / Club Concord as one successor relationship under the legal operator. Do not create a separate current standalone Concord Bowling Club record without evidence of a new independent entity. Preserve historical alias/relationship evidence. |
| Five Dock Bowling Club / The Home Grounds — Five Dock Bowling Club | The council's 2026 directory uses The Home Grounds — Five Dock Bowling Club at 20B Barnstaple Road; the sports-club page uses Five Dock Bowling Club. | Likely alternate public presentation of one candidate, but the reviewed council sources do not establish its legal operator. Keep one provisional candidate and verify the operator before import. |
| Greenlees Park Bowling Club | Council lists it as a bowling club; the 2026 directory supplies a Briars Sports email address. | Retain as a bowling-club candidate and note the shared administrative contact. Do not infer that it is legally identical to Briars Sports or its hockey, netball, rugby and cricket programs. |
| Barnwell Park Golf Club / Barnwell Park Golf Course | Council identifies Barnwell Park Golf Club Ltd as a club established at the course; a separate tender concerns course and pro-shop management. | Club is the candidate sports entity; course is a venue and its manager is a separate role. Do not create duplicate club records for the facility or contractor. |
| Concord Golf Club Ltd / Concord Golf Club Bowling Club | Council's sports-club page labels a bowling entry “Concord Golf Club Bowling Club” at Majors Bay Road with the golf club's phone number. The golf club's own website describes a private golf club and golf course, not a bowling club. | Treat the bowling label as an unresolved council-directory anomaly, not proof of a separate bowls club or golf-club section. Do not create a bowling record until the club or another authoritative source confirms it. The golf club itself is a distinct verified golf entity. |
| Massey Park Golf Club Ltd / Massey Park Golf Club | Council uses both legal-style and shortened names at Ian Parade; its golf-course page refers to membership through the club. | Treat as one candidate; keep course/facility separate. Confirm legal name from the club's own source or registry before canonical identity creation. |
| Sydney Dragon Boat Association / Dragon Sports Association / DSA Dragon Boat Club | Council's 2026 directory groups Dragon Sports Association and DSA Dragon Boat Club at Uhrs Point Reserve; the sports-club page separately names Sydney Dragon Boat Association. | Relationship remains unresolved. Compare official domains, incorporation details and contacts before aliasing or creating separate canonical entities. Council's listing alone does not establish identity. |
| FFB Dragon Boat Club | Council lists FFB Dragon Boat Club separately at Drummoyne; FFB's own current website confirms a club at 461 Henley Marine Drive, Drummoyne. Dragon Boat NSW also lists FFB as a club. | Verified independent dragon-boat club candidate. Do not merge with DSA / Sydney Dragon Boat Association based only on shared sport or geographic proximity. |

## Duplicate-screen limitation

PR #36 recorded a literal case-insensitive substring screen of 51 candidate names against `clubs.html`. No literal strings were found, but this does not establish zero duplicates. Shortened display names, legal suffixes, aliases, parent operators, shared contacts and facility/club distinctions require structured entity-level comparison.

## Required next steps before import

1. Compare all existing directory records by normalized name, alias, sport, suburb, address, domain, phone, email and source.
2. Resolve the Five Dock Bowling Club operator and the Sydney Dragon Boat Association / DSA relationship from the organisations' own authoritative materials or official registry records.
3. Confirm whether the council's Concord Golf Club Bowling Club label is stale or erroneous; do not infer a bowling entity from the listing alone.
4. Verify current operating venue and Canada Bay LGA footprint; a council directory address alone does not prove a club's full geographic footprint.
5. Verify source reuse rights and current operating status. Leave unsupported fields blank.
6. Keep associations, facilities, programs, course operators and club entities as distinct entity types where evidence supports that distinction.

**Data safety:** Documentation-only. No club records or public counts changed, no canonical IDs or affiliation edges created. Australia-only discovery preserved. No production deployment or remote D1 activation.
