# Club directory structured name screen — December 2026

**Snapshot:** `main` after PR #38 merge, commit `be4d517a9e0aafcfaf4f23ec9a19dbce45cfd0af`  
**Input:** `clubs.html`, `const listings=[ ... ]` block  
**Purpose:** Improve the preliminary Canada Bay name-only duplicate screen without changing production or public directory data.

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

The nine repeated name groups are:

| Repeated name | First record / second record observation |
|---|---|
| Essendon Hockey Club | Same sport and Ascot Vale area; second row adds Melbourne Metro region, source and a canonical-looking https URL variant. |
| Avondale Football Club | Same sport and Ascot Vale area; second row adds region/source and www URL variant. |
| Ascot Vale Panthers Football Club | Same sport and area; second row adds region and official website. |
| Aberfeldie Football Club | Same sport and area; second row adds region and website. |
| Airport West Football Club | Same sport and area; second row adds region and website. |
| Essendon Doutta Stars Football Club | Same sport and Essendon area; second row adds region and website. |
| Maribyrnong Park Football Club | Same sport and Moonee Ponds area; second row adds region and website. |
| Athletics Essendon | Same sport, but area differs (Moonee Ponds vs Aberfeldie); second row adds region and website. Confirm operating footprint before merging. |
| Essendon Rowing Club | Same sport and Moonee Ponds area; second row adds region and website. |

These are **potential duplicate/enrichment pairs**, not approved merges. They appear consistent with earlier Moonee Valley source enrichment, but source history and record-level field differences must be reviewed before any cleanup. In particular, do not discard a record or overwrite source evidence solely because the normalized names match.

A locality-name scan of the extracted `name` and `area` fields found two nearby-area references — Training Day Gym (Burwood) and Enterprise Fitness (Abbotsford) — but no existing listing whose name or area explicitly identifies Concord, Five Dock, Drummoyne, Rhodes, Cabarita, Wareemba, Russell Lea or Canada Bay. These two records are not evidence of Canada Bay club identity and are not candidate matches.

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
