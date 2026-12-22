# Western Australia State Sporting Association Crosswalk Review

**Review date:** 23 December 2026  
**Status:** Source-led research register; not a verified master list and not an import-ready dataset.

## Purpose and scope

This review identifies official Western Australian government entry points for checking relationships between SPORTS ONE's Australian sport labels and state-level sporting organisations. It is documentation only. It does not create, modify, or certify sport, club, organisation, affiliation, funding, or production records.

Discover Sports remains Australia-only. Inclusion in this review is not proof that an organisation is currently active, incorporated under a particular legal name, affiliated to a national body, recognised for a current period, funded, or authorised for data reuse.

## Official source hierarchy

| Source | What it supports | Important limitation |
|---|---|---|
| [WA Government — Sport and recreation associations](https://www.wa.gov.au/service/sport-and-recreation/sport-and-fitness-development/sport-and-recreation-associations) | Government-published list described as recognised State sporting associations. The page reports last updated 15 August 2025. | Dated snapshot. Re-check the live page and any linked directory before asserting current recognition in December 2026. |
| [Department of Local Government, Sport and Cultural Industries — State sporting associations](https://www.dlgsc.wa.gov.au/sport-and-recreation/state-sporting-associations) | Detailed sport-by-sport association entry point and contact/website information. | Directory content is not, by itself, evidence of a current formal recognition decision, legal status, or national affiliation for every listed entry. |
| [WA DLGSC — Regional Athlete Travel Subsidy Scheme guidelines](https://www.dlgsc.wa.gov.au/funding/sport-and-recreation-funding/regional-athlete-travel-subsidy-scheme/regional-athlete-travel-subsidy-scheme-guidelines) | Appendix 2 provides a programme-specific list of eligible sports and associated state organisations. | Scheme eligibility is a purpose-specific funding rule, not a universal recognition register or exhaustive list of all sports and associations. |
| [ASC — Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory) | National NSO/NSOD identity, sport, recognition status, funding status and category. | National recognition and funding are separate fields. This does not independently prove a particular WA state body's affiliation or recognition. |
| [ASC Clearinghouse — National Sporting Organisations](https://www.ausport.gov.au/clearinghouse/evidence/structure-of-australian-sport/nso) | Explains the relationship between national NSO/NSOD bodies and state sporting organisations. | General sector explanation; verify each organisation's actual current affiliation from primary sources. |

## Crosswalk rules

1. Preserve separate source records for the WA recognised-association page, the DLGSC sport-by-sport directory, and programme-specific eligibility schedules. Do not merge them into a single undifferentiated list.
2. Record the source title, exact URL, retrieval/review date, page update date when stated, jurisdiction, sport label, organisation's displayed name, organisation website, source role, and evidence excerpt or location.
3. Use distinct relationship values such as `recognised_state_association`, `directory_listing`, `programme_eligible_association`, `national_body`, `state_branch`, and `unverified_candidate`. Do not infer one relationship from another.
4. Where a national organisation appears in a WA context, distinguish the national legal entity from its WA branch or affiliated state body.
5. Preserve multiple organisations under a sport heading as separate candidates until governance and legal-entity checks establish whether they are governing bodies, disciplines, branches, specialist providers, or member associations.
6. Do not infer a formal recognition decision from a contact listing, a website link, inclusion in a travel subsidy schedule, or an organisation's name.
7. Do not infer ASC recognition or funding from WA recognition. Verify national recognition and funding independently in the current ASC directory.
8. Treat para-sport, disability, deaf, blind, transplant, Special Olympics, and inclusive pathways as first-class relationships. They may have separate national/state bodies or be delivered within a broader sport organisation; do not assume either arrangement.
9. Record uncertainty explicitly. A sport taxonomy label can map to more than one organisation, and one organisation can govern several labels.
10. Complete source-rights review before copying contact details, logos, descriptions, or other third-party content into SPORTS ONE.

## Initial verification priorities

The following are review tasks, not claims that a complete association match has already been established:

- Compare each of the 140 SPORTS ONE sport labels against the WA recognised-association page and DLGSC directory.
- Resolve umbrella headings and related disciplines (for example, cycling disciplines, aquatic disciplines, martial arts, shooting disciplines, and motor sport) without treating a shared heading as proof of one governing body.
- Distinguish state bodies from national organisations and commercial operators.
- Check whether listed bodies are current, legally constituted, and affiliated to the relevant national organisation where that relationship is asserted.
- Cross-check adaptive and disability sport pathways, including cases where a sport is integrated into a mainstream state body.
- Mark absent or ambiguous matches as `not_found_in_reviewed_source` or `requires_manual_verification`; absence from one government list is not proof that no organisation exists.
- Record the source's publication/update date and review it again before operational use.

## Known source caveats

- The WA Government recognition page states that it was last updated on 15 August 2025. This review therefore treats it as a dated government snapshot until a newer official update or direct confirmation is obtained.
- The DLGSC state-association page provides useful sport-specific entries and contact routes, but a directory entry should not automatically be promoted to formal recognition.
- The Regional Athlete Travel Subsidy Scheme schedule is explicitly tied to that scheme. Its eligible sports and association pairings must not be represented as the complete WA sport governance landscape.
- ASC recognition, ASC funding, state recognition, state programme eligibility, and membership of a peak body are separate attributes and require separate evidence.

## Acceptance gate before any data import

- [ ] Re-open the WA Government recognised-association source and record its current update date.
- [ ] Extract the complete current list from the official source, preserving headings and links.
- [ ] Compare against the DLGSC directory and record differences rather than silently reconciling them.
- [ ] Verify legal/display names, websites, current operating status, and jurisdiction from primary organisation sources.
- [ ] Verify national affiliation and ASC recognition independently.
- [ ] Classify sport scope, disciplines, para/inclusive pathways, and branch relationships.
- [ ] Complete duplicate review against existing organisation records.
- [ ] Complete source-rights and privacy review.
- [ ] Produce a coverage/gap report and obtain human review.
- [ ] Only then consider a separately approved, evidence-backed data import.

## Source links

- WA Government, [Sport and recreation associations](https://www.wa.gov.au/service/sport-and-recreation/sport-and-fitness-development/sport-and-recreation-associations).
- WA DLGSC, [State sporting associations](https://www.dlgsc.wa.gov.au/sport-and-recreation/state-sporting-associations).
- WA DLGSC, [Regional Athlete Travel Subsidy Scheme guidelines](https://www.dlgsc.wa.gov.au/funding/sport-and-recreation-funding/regional-athlete-travel-subsidy-scheme/regional-athlete-travel-subsidy-scheme-guidelines).
- Australian Sports Commission, [Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory).
- Australian Sports Commission, [National Sporting Organisations](https://www.ausport.gov.au/clearinghouse/evidence/structure-of-australian-sport/nso).
