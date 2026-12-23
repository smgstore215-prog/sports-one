# Tasmania State Sporting Organisation Crosswalk Review

**Review date:** 23 December 2026  
**Status:** Source-led research register; not a verified master list and not an import-ready dataset.

## Purpose and scope

This document defines how SPORTS ONE should review Tasmanian state sporting organisations (SSOs), state disability sporting organisations (SDSOs), state active recreation providers (SARPs), and state sector service providers (SSSPs) against the Australian sport taxonomy.

It is a documentation-only review. No sport, club, organisation, affiliation, funding, D1, or production records are created or changed. Discover Sports remains Australia-only.

## Official source hierarchy

| Source | What it supports | Limitation |
|---|---|---|
| [Active Tasmania](https://www.active.tas.gov.au/) | Official state government entry point for sport and active recreation policy, funding, organisations and resources. | Landing page; not a complete list of recognised state sporting organisations. |
| [Active Tasmania — Clubs and organisations](https://www.active.tas.gov.au/clubs_and_organisations) | Official guidance for clubs, associations and organisations, including governance, safe/fair sport, inclusion and sector resources. | Support and guidance page, not a recognition register. |
| [Tasmanian Sport Census](https://www.active.tas.gov.au/clubs_and_organisations/tasmanian-sport-census) | Describes annual census cohort: State Sporting Organisations, State Active Recreation Providers and national organisations operating in a unitary or one-management structure. | Census participation is not the same as formal recognition, funding, or an exhaustive list of all Tasmanian sport organisations. The page describes the 2026 census window; retain its actual date and cohort when using it historically. |
| [2025–26 Active Industry Fund successful applicants](https://www.active.tas.gov.au/__data/assets/pdf_file/0010/587143/2025-26-Active-Industry-Fund-Recipients.pdf) | Dated funding cohort and named successful applicants, with amounts. | Funding award is not proof of recognition, affiliation, or an exhaustive SSO list. The list also contains non-sport peak bodies and service organisations. |
| [2027–28 Active Industry Fund successful applicants](https://www.active.tas.gov.au/__data/assets/pdf_file/0009/653328/Successful-Applicants-2027-28-Active-Industry-Fund.PDF) | Current named 36-recipient cohort and published award amounts; the Tasmanian Government's 8 December 2026 release confirms more than A$4.8m over two years and close to 90,000 registered members represented. | A dated funding cohort, not a full recognition register. Some recipients are combined applicants, national/unitary organisations or sector service bodies; retain the published applicant label and verify each entity and role separately. |
| [Active Industry Project Fund 2025–2027 guidelines](https://active.tas.gov.au/__data/assets/pdf_file/0010/557335/GUIDELINES-Active-Industry-Project-Fund-2025-2027.PDF) | Defines applicant entity classes and eligibility conditions. For relevant SSO/SDSO applicants, guidelines require recognition by or affiliation to an ASC-recognised NSO/NDSO and recognition as the state body for the sport. | Eligibility rules for a particular funding program, not a universal state recognition register. |
| [ASC Clearinghouse — Tasmania](https://www.ausport.gov.au/clearinghouse/evidence/australian-sport-policy/tas) | National-level context for Active Tasmania and the Tasmanian Institute of Sport. | Context page, not a state association directory. |
| [ASC Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory) | Independent verification of national NSO/NSOD identity, sport, recognition status and funding status. | National recognition/funding does not prove a Tasmanian state-body relationship. |

## Classification model

Keep the following entity roles separate:

- `state_sporting_organisation` (SSO)
- `state_disability_sporting_organisation` (SDSO)
- `state_active_recreation_provider` (SARP)
- `state_sector_service_provider` (SSSP)
- `national_sporting_organisation` (NSO)
- `national_disability_sporting_organisation` (NDSO/NSOD, preserving the source's terminology)
- `state_branch_or_affiliate`
- `funded_program_recipient`
- `census_participant_or_invitee`
- `unverified_candidate`

A single organisation may have more than one documented role, but each role must have its own evidence and effective dates. Do not infer formal recognition from funding, census participation, a directory entry, or a national body's website.

## Initial funding-cohort leads — not recognition determinations

The 2025–26 Active Industry Fund successful-applicant PDF names a range of sport organisations, including Athletics Tasmania, AusCycling, Softball Tasmania, Australian Sailing, Surfing Tasmania, AusTriathlon, Swimming Tasmania, Badminton Tasmania, Table Tennis Tasmania, Basketball Tasmania, Tasmanian Karate Federation, Bowls Tasmania, Tasmanian Rugby Union, Equestrian Tasmania, Tennis Tasmania, Golf Tasmania, Tenpin Bowling Tasmania, Gymnastics Tasmania, Touch Football Australia, Hockey Tasmania, Volleyball Tasmania, Little Athletics Tasmania, Water Polo Tasmania, Motorcycling Tasmania, Orienteering Tasmania, Paddle Tasmania, Pony Club Tasmania and Rowing Tasmania.

It also includes organisations whose roles are not simply sport-specific SSOs, such as Scouts Tasmania, the Alcohol and Drug Foundation, New Horizons Tasmania, Sports Medicine Australia, Royal Life Saving Society Tasmania, Womensport and Recreation Tasmania, and Working It Out.

These entries are useful leads for source verification only. Preserve the funding program, funding year, organisation label and amount exactly as published. Do not convert this cohort into an SSO master list, and do not assume an organisation is currently funded after the stated period.

## 2027–28 Active Industry Fund update — 23 December 2026

The official 2027–28 successful-applicant cohort is now available as a separate, dated funding source. The existing [Tasmania Sport Governance Candidate Register](TASMANIA-SPORT-GOVERNANCE-CANDIDATE-REGISTER.md) transcribes the 36 published applicant labels and award amounts from the Active Tasmania PDF. The Tasmanian Government's 8 December 2026 announcement independently confirms 36 funded organisations, more than A$4.8 million across two years, grants up to A$240,000 and close to 90,000 registered members represented.

Keep this cohort distinct from the 2025–26 Active Industry Fund cohort and the 2025–27 Active Industry Project Fund recipients. The Project Fund is a separate competitive stream with its own applicant eligibility and project purpose. Neither funding cohort is a complete SSO/SDSO register or proof of a recipient's exclusive governing authority. In particular, combined applicant labels (such as Athletics Tasmania & Little Athletics Tasmania) and national organisations operating in Tasmania must not be split into legal entities or assigned state-branch relationships without separate evidence.

## Crosswalk and verification rules

1. Compare each of the 140 SPORTS ONE sport labels with the official sources, but allow one-to-many and many-to-one relationships.
2. Record the source title, exact URL, retrieval date, publication/update date, funding year or census year, state, sport label, displayed organisation name, role, evidence location, and verification state.
3. Distinguish Tasmanian-incorporated entities, state branches of national bodies, national bodies operating under a unitary/one-management structure, and affiliated state associations.
4. Verify each SSO/SDSO's relationship to its national body independently. The Project Fund eligibility rules provide a useful test for that funding program, but must not be generalised to every organisation or program.
5. Verify ASC recognition and ASC funding separately in the current Australian Sports Directory. The ASC states that recognition does not automatically entitle an organisation to funding and recognition is for a defined period.
6. Keep active recreation providers and sector service providers distinct from sport governing bodies even where they serve the same participant community.
7. Treat para-sport, disability, deaf, blind, intellectual impairment, transplant, Special Olympics and inclusive pathways as first-class. Check whether provision is integrated within a mainstream sport body or delivered by a separate disability sport organisation.
8. Do not assume a funded organisation is the sole governing body for a sport, or that an unfunded organisation is not recognised.
9. Preserve ambiguous, missing and conflicting relationships explicitly. Absence from a funding list or census cohort is not proof that an organisation does not exist.
10. Complete source-rights and privacy review before copying contact details, logos, descriptions or other third-party content.

## Priority verification tasks

- Obtain the current Active Tasmania program guidance and any current state organisation lists directly from official sources.
- Record the 2026 Sport Census cohort and dates as a separate dated dataset; do not use census participation as a recognition flag.
- Reconcile the 2025–26 Active Industry Fund award list against the 2025–2027 Project Fund entity classes and eligibility rules.
- Check whether organisations with national names (for example, Touch Football Australia) operate in Tasmania through a unitary structure or a separate state affiliate.
- Resolve overlaps across cycling, athletics, aquatic sports, equestrian, martial arts, motorsport, and adaptive sport pathways.
- Verify legal names, current websites, operating status, national affiliation and sport scope from the organisations' own primary sources.
- Cross-check national recognition and funding in the current ASC directory.
- Produce a gap report and obtain human review before any data import.

## Acceptance gate before import

- [ ] Re-open each Active Tasmania source and record current page/update dates.
- [ ] Capture census cohort and funding cohorts separately, with their effective dates.
- [ ] Verify SSO/SDSO status and national affiliation from primary evidence.
- [ ] Verify ASC recognition and funding independently.
- [ ] Classify SARP and SSSP organisations separately from governing bodies.
- [ ] Verify legal/display names, jurisdiction, websites and current operating status.
- [ ] Review adaptive/inclusive pathways and overlapping sport scopes.
- [ ] Complete duplicate review against existing organisation records.
- [ ] Complete source-rights and privacy review.
- [ ] Produce coverage/gap report and obtain human approval.
- [ ] Only then consider a separately approved, evidence-backed import.

## Sources

- [Active Tasmania](https://www.active.tas.gov.au/).
- [Clubs and organisations](https://www.active.tas.gov.au/clubs_and_organisations).
- [Tasmanian Sport Census](https://www.active.tas.gov.au/clubs_and_organisations/tasmanian-sport-census).
- [2025–26 Active Industry Fund successful applicants](https://www.active.tas.gov.au/__data/assets/pdf_file/0010/587143/2025-26-Active-Industry-Fund-Recipients.pdf).
- [Active Industry Project Fund 2025–2027 guidelines](https://active.tas.gov.au/__data/assets/pdf_file/0010/557335/GUIDELINES-Active-Industry-Project-Fund-2025-2027.PDF).
- [ASC Clearinghouse — Tasmania](https://www.ausport.gov.au/clearinghouse/evidence/australian-sport-policy/tas).
- [ASC Australian Sports Directory](https://www.ausport.gov.au/australian_sports_directory).
