# NSW 2026 State Sporting Organisation recognition source refresh

**Checked:** 23 December 2026  
**Jurisdiction:** New South Wales  
**Scope:** Recognition-program interpretation and source-page structure; no organisation records are created or modified.

## Current recognition framework

The NSW Office of Sport describes its State Sporting Organisation Recognition Program as a pathway for organisations seeking recognition as either a State Sporting Organisation (SSO) or a State Sporting Organisation for people with Disability (SSOD). Recognition identifies the pre-eminent body responsible for development of the sport in NSW.

The current program page describes an eight-point eligibility assessment aligned to the modern sport operating environment. It identifies governance and leadership, risk management, strategic and operational planning, organisational health, accountability and reporting, and performance management among the standards expected. Approved organisations must complete a Recognition Agreement valid for three years. The Office of Sport may take action, including withdrawal of recognition, if warranted.

Recognition provides formal status and non-financial support. It is a prerequisite for eligibility to apply for some Office of Sport grant programs; recognition itself is not a grant award or proof that funding was received. The separate 2024/25 program page explicitly says no funding is awarded under that recognition program.

## Reading the current recognised-organisations page

The NSW Government's current recognised-organisations page states that it lists currently recognised SSOs and SSODs and that recognition confirms the leading body responsible for sport development in NSW. It publishes an alphabetically grouped organisation list but does not attach an SSO/SSOD category label to each individual organisation in the page's current list.

Accordingly:

- Preserve the source-exact organisation names and the fact that the government page places them in its recognised SSO/SSOD list.
- Do not infer an individual SSO-versus-SSOD category from an organisation's name, sport, or adaptive remit where the current page does not label it.
- A 2022 Office of Sport PDF contains historical category and tier fields. Treat those fields as dated historical evidence, not as current category assignments unless a current source confirms them.
- The page's separate **Sports for people with disability** section is a participation/pathway guide. It includes examples such as all-abilities sport, inclusion programs, para units and adaptive equipment. Do not automatically treat every item in that section as a recognised SSOD or a separate governing organisation.
- Some names in the recognised list are national or cross-jurisdiction organisations (for example, AFL NSW ACT, Australian Sailing, Deaf Sport Australia and Wheelchair Sports NSW ACT). A NSW recognition listing does not, by itself, prove a separate NSW-incorporated legal entity.
- Recognition is time-bound and subject to the Recognition Agreement. Recheck the live government listing before asserting current status in a product record.

## Entity-resolution cautions retained for later review

The source list includes names that need identity checks before canonicalisation, including the source spelling **“NSW Parchute Council”**, the acronym **“NSWERA”**, and broad or service-oriented names such as **“Sports 4 all”** and **“Blind Sporting Association of NSW.”** Preserve the published strings as source evidence; verify legal/display names and sport remit from the organisation itself rather than silently correcting or expanding them.

The list also contains potentially overlapping or related pathways (for example, karting, football, shooting, bocce and adaptive sport). Similar sport labels are not sufficient evidence that two source-listed organisations are duplicates or that one has authority over the other.

## Recommended data handling

1. Store NSW recognition as a dated, source-backed relationship, not a permanent boolean on an organisation.
2. Keep recognition category (SSO, SSOD, or unresolved) separate from organisation type, sport taxonomy and disability participation pathways.
3. Store the three-year agreement period only where the organisation's own agreement or an official source supports its effective dates.
4. Keep funding awards and grant eligibility as separate dated relationships.
5. Retain national entity, NSW branch and cross-jurisdiction body identities separately until legal and affiliation evidence supports a relationship.
6. Do not infer club affiliation, competition coverage, current operating status, API availability or data-feed rights from recognition.

## Official sources

- [NSW Government — Recognised State Sporting Organisations and SSODs](https://www.nsw.gov.au/sport-and-recreation/running-your-club-or-organisation/recognised-sso-nsw)
- [NSW Government — State Sporting Organisation Recognition Program](https://www.nsw.gov.au/sport-and-recreation/running-your-club-or-organisation/sso-recognition-program)
- [NSW Office of Sport — State Sporting Organisation Recognition Program](https://www.sport.nsw.gov.au/sport-sector-organisational-health/nsw-state-sporting-organisation-recognition-program)
- [NSW Government — 2024/25 State Sporting Organisation Recognition Program](https://www.nsw.gov.au/grants-and-funding/state-sporting-organisation-recognition-program-2024/25)
- [Office of Sport — Recognised State Sporting Organisations, 2022 PDF](https://www.sport.nsw.gov.au/sites/default/files/2022-09/List%20of%20Recognised%20SSOs%202022.PDF)
- [Australian Sports Commission — State Sporting Organisations](https://www.ausport.gov.au/clearinghouse/evidence/structure-of-australian-sport/sso)

## Boundary

This is a documentation-only source interpretation. It does not certify the legal identity or current recognition category of each listed organisation, create a complete NSW governance census, or modify SPORTS ONE sport/club data. No data imports, canonical-ID changes, affiliation edges, D1/production changes, feeds, payments or deployment are included.
