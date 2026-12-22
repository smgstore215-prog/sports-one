# NSW — Canada Bay bowling, golf and dragon-boat entity review

**Review date:** 22 December 2026  
**Scope:** Council-listed Canada Bay candidates that may represent a club, a facility, a trading name or an umbrella organisation. This is a source reconciliation note, not an import approval.

## Evidence reviewed

- City of Canada Bay, [Find a sports club](https://www.canadabay.nsw.gov.au/lifestyle/sports-and-recreation/find-a-sports-club): lists Greenlees Park Bowling Club, Concord Bowling Club, Concord Golf Club Bowling Club, Five Dock Bowling Club, Barnwell Park Golf Club, Massey Park Golf Club, Sydney Dragon Boat Association and other sport organisations.
- City of Canada Bay, [Clubs & leisure groups](https://www.canadabay.nsw.gov.au/lifestyle/sports-and-recreation/clubs-societies-and-social-leisure-groups): lists Barnwell Park Golf Club Ltd, Concord Golf Club Ltd, Greenlees Park Bowling Club, Massey Park Golf Club Ltd, Sydney Rowing Club, Drummoyne Rowing Club and other entities.
- City of Canada Bay, [2026 community directory](https://www.canadabay.nsw.gov.au/sites/default/files/2026%20directory%20for%20web.pdf): separately labels bowling, dragon-boat and golf entries, including Concord Bowlo, The Home Grounds — Five Dock Bowling Club, Greenlees Park Bowling Club, Dragon Sports Association / DSA Dragon Boat Club, Barnwell Park Golf Club, Concord Golf Club Ltd and Massey Park Golf Club.
- City of Canada Bay, [Golf courses](https://www.canadabay.nsw.gov.au/community/community-services/golf-courses): describes Barnwell Park Golf Club Ltd and Massey Park Golf Club as clubs associated with the council's golf facilities.

## Reconciliation findings and cautions

| Council display name(s) | Preliminary entity interpretation | Required handling |
|---|---|---|
| Concord Bowling Club / Concord Bowlo | Likely the same Concord bowling venue/club presentation; 2026 directory calls it Concord Bowlo and points to canadabayclub.com.au/concordbowlo. | Keep one candidate identity pending confirmation of legal operator and whether the bowlo is a club entity or venue/sub-brand of Canada Bay Club. Do not create two records. |
| Five Dock Bowling Club / The Home Grounds — Five Dock Bowling Club | Likely alternate public/trading presentation for one bowling operation; the 2026 directory gives The Home Grounds — Five Dock Bowling Club. | One provisional candidate; verify legal entity/operator and official domain before import. |
| Greenlees Park Bowling Club | Council lists it in both sport-club and leisure-group directories; contact/domain is shared with Briars Sports. | Treat as a bowling club candidate, but record any parent/umbrella relationship to Briars Sports without assuming it is the same legal entity as Briars cricket, hockey, netball or rugby sections. |
| Barnwell Park Golf Club / Barnwell Park Golf Course | Council distinguishes the golf club from the course/facility and describes Barnwell Park Golf Club Ltd as established at the course. | Club and course must not become duplicate club records. The golf club is the candidate entity; course is a venue. |
| Concord Golf Club Ltd | Council's leisure and 2026 directory list this as a club, while sport directory also refers to Concord Golf Club Bowling Club at the same locality. | Verify whether the bowling reference is a section/venue operated by Concord Golf Club Ltd or a separate entity. Do not create a second golf-club record from the bowling label. |
| Massey Park Golf Club Ltd / Massey Park Golf Club | Council's leisure and 2026 directory use both legal-style and shortened display names. | One candidate pending legal-name check; course is a venue, not a second club. |
| Sydney Dragon Boat Association / Dragon Sports Association (DSA) / DSA Dragon Boat Club | The council's sport directory uses Sydney Dragon Boat Association; its leisure directory and 2026 directory use Dragon Sports Association / DSA Dragon Boat Club at Uhrs Point Reserve. These may be related or distinct. | Unresolved identity. Compare official domains, incorporation and governing contacts before creating separate records or alias links. |
| FFB Dragon Boat Club | Separately listed by council's leisure directory at Drummoyne. | Treat as a distinct candidate from DSA only after official identity/domain confirmation; shared sport alone does not imply duplication. |

## Directory screening limitation

The literal substring screen documented in PR #36 did not find the 51 council display strings in `clubs.html`. This review shows why that result cannot establish zero duplicates: shortened display names, legal suffixes, aliases, parent operators and facility/club distinctions require entity-level comparison. No candidate is approved for import by this note.

## Required next steps

1. Resolve the Concord Bowlo / Canada Bay Club operator relationship and Five Dock Bowling Club / The Home Grounds identity.
2. Resolve Concord Golf Club's bowling label and the DSA / Sydney Dragon Boat Association identity using each organisation's own authoritative materials or incorporation records.
3. Compare official domains, contact details, legal names, sports and operating venues against all existing directory entries and NSW council candidates.
4. Confirm source rights and current status; leave unsupported fields blank.

**Data safety:** Documentation-only. No club records or public counts changed, no canonical IDs or affiliation edges created. Australia-only discovery preserved. No production deployment or remote D1 activation.
