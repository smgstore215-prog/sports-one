# NSW — City of Canada Bay candidate duplicate-screen (preliminary)

**Screen date:** 22 December 2026  
**Repository snapshot:** `main` after PR #35 merge (continuity merge commit `a74623c83b94faf6910486c84a983bb8ebb8bb9b`).  
**Compared file:** `clubs.html` current starter directory.

## Method and result

A literal, case-insensitive substring screen was run against the complete current `clubs.html` source for the 51 candidate names listed below. None of the supplied name strings appeared as literal substrings in that file.

This is only a first-pass text screen. It is **not** a verified zero-duplicate result: aliases, punctuation/word-order variants, shortened names, trading names, parent organisations, junior/senior sections, shared domains, incorporated legal names and clubs represented under a different display name can evade this test. The source file also contains a mixture of quoted and unquoted object syntax, so this screen deliberately does not claim to parse or resolve every entity record.

## Candidate names screened

- Greenlees Archery Club
- Concord Triathlon Club
- Sydney Juniors Triathlon Club
- Western Suburbs Little Athletics Club
- Concord Giants Club
- Drummoyne Power AFL
- Briars Hockey
- Alliance Jiu Jitsu
- Kumite Jiu Jitsu
- Briars Netball
- Burwood United Netball Club
- Five Dock All Saints Netball Club
- Inner Western Suburbs Netball Association
- Greenlees Netball Club
- Western Suburb Australian Football and Netball Club
- Abbotsford Junior Football Club
- Concord Junior Soccer Club
- Football Club Five Dock
- Inter-Lions Soccer Club
- Russell Lea Women's Soccer Club
- Cabarita Swimming Club
- Concord Comets Baseball Club
- Five Dock Falcons Baseball Club
- Yaralla Cricket Club
- Concord Briars Cricket
- Burwood Briars Cricket
- Inner West Harbour Junior Cricket Association
- NSW Churches Cricket Union
- Balmain Touch Football Association
- Abbotsford Rowing Club
- Drummoyne Rowing Club
- Sydney Rowing Club
- Abbotsford Sailing Club
- Dobroyd Aquatic Club
- Drummoyne Sailing Club
- Sydney Dragon Boat Association
- Concord Burwood United Junior Rugby League
- Five Dock RSL Junior Rugby League
- Balmain District Junior Rugby League
- Briars Rugby Union
- Drummoyne District Rugby Football Club
- West Harbour Rugby Club
- Wests Juniors Rugby Union
- Drummoyne Water Polo Club
- Canada Bay Cannons Youth AFL
- Concord Bowlo
- Five Dock Bowling Club
- Greenlees Park Bowling Club
- Barnwell Park Golf Club
- Concord Golf Club
- Massey Park Golf Club

## Required follow-up before import

1. Parse all existing directory entries into a normalized, structured comparison set and inspect every record's name, sport, suburb, region, website/domain, source and summary.
2. Compare candidate aliases and likely parent/section relationships, not only exact display names.
3. Verify each organisation's current official identity and operating venue; a postal address or council grouping alone does not establish Canada Bay LGA footprint.
4. Classify associations, alliances, academies, programs, facilities and junior/senior sections separately from independent clubs.
5. Verify official contact routes and source reuse rights. Do not fill unsupported fields or create canonical IDs/affiliation edges without evidence.

**Data safety:** This is a documentation-only audit. No club records were imported, changed or removed; public directory count is unchanged; no canonical IDs or affiliation edges were created. Australia-only discovery remains in force. No production deployment or remote D1 activation.
