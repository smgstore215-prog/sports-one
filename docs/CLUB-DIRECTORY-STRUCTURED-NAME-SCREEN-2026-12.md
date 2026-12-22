# Club directory structured name screen — December 2026

**Snapshot:** `main` after PR #38 merge, with the subsequent structured-screen audit commit on `main`.  
**Input:** `clubs.html`, `const listings=[ ... ]` block  
**Purpose:** Improve the preliminary Canada Bay name-only duplicate screen and document the separate Moonee Valley repeated-name review without changing public directory data.

## Method

The listing block mixes quoted and unquoted object keys, so a direct JSON parse fails. A small lexical scan was used instead: it tracks single-, double- and backtick-quoted strings, escaped characters and curly-brace depth, then extracts each top-level listing object. A lightweight property reader extracts `name`, `type`, `sport`, `area`, `region`, `url` and `source` where present. Names were normalized with Unicode decomposition, lowercasing, punctuation/whitespace folding and ampersand-to-“and” conversion.

This is a structured **name-field** screen, not a complete JavaScript parser, canonical entity resolver or legal-identity check. It does not prove absence of aliases, shared operators, parent/section relationships, or venue overlaps.

## Results

- Top-level listing objects identified: **472**
- Non-empty name fields extracted: **472**
- Unique normalized names: **463**
- Repeated normalized-name groups: **9** (18 rows)
- Canada Bay candidate names from PR #36: **51**
- Exact normalized-name matches against the 472 extracted records: **0**
- Candidate-name substring matches against the full `clubs.html` source: **0**

## Moonee Valley repeated-name review

The following are repeated normalized-name pairs in the current 472-object directory. Row numbers refer to the one-based object order inside `const listings`, not source-file line numbers.

| Listing | Rows | Shared evidence | Enrichment / disposition |
|---|---:|---|---|
| Essendon Hockey Club | 36, 459 | Same sport, Ascot Vale area, 1 Hockey Lane address and info@essendonhockey.com.au email | Row 459 adds Melbourne Metro, council source and the www URL form. Strong same-entity enrichment candidate. |
| Avondale Football Club | 39, 464 | Same soccer sport, Ascot Vale area, Fairbairn Park address and info@avondalefc.com.au email | Row 464 adds Melbourne Metro and council source; URL differs only by www. Strong same-entity enrichment candidate. |
| Ascot Vale Panthers Football Club | 48, 437 | Same Australian rules sport, Ascot Vale area, Walter Street Reserve and junior email | Row 437 adds Melbourne Metro and official website. Strong same-entity enrichment candidate. |
| Aberfeldie Football Club | 49, 438 | Same Australian rules sport, Aberfeldie area, Clifton Park address and contact email | Row 438 adds Melbourne Metro and website. Strong same-entity enrichment candidate. |
| Airport West Football Club | 50, 439 | Same Australian rules sport, Airport West area, Etzel Street Reserve and contact email | Row 439 adds Melbourne Metro and website. Strong same-entity enrichment candidate. |
| Essendon Doutta Stars Football Club | 51, 442 | Same Australian rules sport, Essendon area, Buckley Park address and contact email | Row 442 adds Melbourne Metro and website. Strong same-entity enrichment candidate. |
| Maribyrnong Park Football Club | 52, 444 | Same Australian rules sport, Moonee Ponds area, Maribyrnong Park address and contact email | Row 444 adds Melbourne Metro and website. Strong same-entity enrichment candidate. |
| Athletics Essendon | 53, 450 | Same club name and athletics discipline; both are supported by council/club sources | **Do not treat as a simple drop-one duplicate.** Row 53 gives Corio Street, Moonee Ponds and the secretary email; row 450 gives Moonee Valley Athletics Centre / Aberfeldie Park, Aberfeldie, Melbourne Metro and the club website. Retain both venue/location details if a future canonical club entity is introduced. |
| Essendon Rowing Club | 55, 471 | Same rowing sport, Moonee Ponds area, 48 The Boulevard address, phone and email | Row 471 adds Melbourne Metro and official website. Strong same-entity enrichment candidate. |

The official [Moonee Valley City Council Local Sports Clubs directory](https://mvcc.vic.gov.au/live/my-neighbourhood/local-sports-clubs/) independently lists the relevant clubs and contact/location details. The [Essendon District Football League club directory](https://essendondfl.com.au/edflclubs/) provides a second official cross-check for several local Australian-rules clubs. Athletics Essendon's own [club website](https://athleticsessendon.org.au/) and [Athletics Victoria club profile](https://athsvic.org.au/clubs/athletics-essendon/) identify the club and its Moonee Valley Athletics Centre location at Corio Street, Moonee Ponds; the council listing's Aberfeldie Park / Aberfeldie wording is therefore best retained as an additional venue/location reference pending direct reconciliation, not discarded.

**Suggested future data treatment:** For the eight same-address/contact pairs, consider keeping the enriched row and carefully carrying forward any non-empty fields from the earlier row. This is a proposal only; no records are consolidated in this change. For Athletics Essendon, preserve both venue/location references and reconcile the differing suburb/address descriptions before any record edit.

## Canada Bay candidate interpretation

The zero exact-name result strengthens the preliminary text screen but does not clear the 51 candidates for import. The follow-up still needs:
1. Alias, trading-name, legal-name and parent/section comparisons.
2. Official domain, phone, email and venue comparison.
3. Actual operating footprint within Canada Bay LGA, not just postal address or a council directory grouping.
4. Entity-type separation for clubs, associations, alliances, facilities, academies, programs and course operators.
5. Source rights and current operating-status verification.

PR #38's Canada Bay entity findings remain relevant: Concord Bowlo is a successor/business-name relationship under Canada Bay Club rather than an assumed independent current club; Five Dock Bowling Club's operator remains unresolved; Greenlees Park's shared Briars contact does not prove legal identity; Concord Golf Club's bowling label remains unverified; DSA/Sydney Dragon Boat Association identity remains unresolved; and FFB Dragon Boat Club is separately supported by its own official identity.

## Data safety and scope

Audit/documentation only. No listing was edited, deleted, imported or re-keyed. No public count changed; no canonical IDs or affiliation edges created. Australia-only discovery preserved. No production deployment or remote D1 activation.

## README count reconciliation

The README previously described the club directory as containing 473 listings in three places. The structured scan of the current `clubs.html` listing array identifies 472 top-level listing objects. This PR updates those three README references to 472 so the summary matches the audited directory snapshot. This is a documentation count correction only; it does not change the directory data.
