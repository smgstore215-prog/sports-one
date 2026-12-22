#!/usr/bin/env python3
"""SQLite contract tests for the SPORTS ONE canonical sports-data foundation."""
from pathlib import Path
import sqlite3
import sys

ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = ROOT / "backend" / "migrations"


def expect_integrity_error(connection, sql, params=()):
    try:
        connection.execute(sql, params)
    except sqlite3.IntegrityError:
        return
    raise AssertionError("Expected an integrity constraint to reject the operation: " + sql)


def main():
    connection = sqlite3.connect(":memory:")
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        for filename in (
            "0001_create_club_enquiries.sql",
            "0002_platform_foundation.sql",
            "0003_role_lifecycle_and_permissions.sql",
            "0004_organization_role_reviewer_delegations.sql",
            "0005_unified_sports_data.sql",
            "0006_sports_data_source_rights_reviews.sql",
            "0007_immutable_source_rights_review_audit.sql",
        ):
            path = MIGRATIONS / filename
            if not path.is_file():
                raise AssertionError("Missing migration: " + filename)
            connection.executescript(path.read_text(encoding="utf-8"))

        required = {
            "sports_data_sources", "sports_entities", "sports_source_records",
            "sports_entity_aliases", "sports_entity_field_evidence",
            "sports_entity_relationships", "sports_entity_merge_reviews", "sports_data_source_rights_reviews",
        }
        tables = {row[0] for row in connection.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        )}
        if not required.issubset(tables):
            raise AssertionError("Missing canonical data tables: " + ", ".join(sorted(required - tables)))

        connection.execute(
            "INSERT INTO sports_data_sources(source_id,source_name,source_type,source_url,rights_status,created_at,updated_at) "
            "VALUES('src-asc','Australian Sports Commission','government','https://www.sportaus.gov.au/','review_pending','2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_data_sources(source_id,source_name,source_type,created_at,updated_at) "
            "VALUES('src-state','State sport directory','government','2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO platform_users(id,identity_issuer,identity_subject,email_normalized,display_name,preferred_language,account_status,created_at,updated_at) "
            "VALUES('reviewer-user','https://issuer.example','subject-reviewer','reviewer@example.test','Rights Reviewer','en','active','2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_data_source_rights_reviews(review_id,source_id,reviewer_user_id,decision,notes,created_at) "
            "VALUES('rights-review-1','src-asc','reviewer-user','approved','Licence checked by independent reviewer','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_data_source_rights_reviews(review_id,source_id,reviewer_user_id,decision,created_at) "
            "VALUES('rights-review-bad','src-asc','reviewer-user','unknown','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entities(entity_id,entity_type,canonical_name,country_code,lifecycle_status,created_at,updated_at) "
            "VALUES('sport-cricket','sport','Cricket','AU','active','2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entities(entity_id,entity_type,canonical_name,country_code,created_at,updated_at) "
            "VALUES('club-provisional-1','club','Example Cricket Club','AU','2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entities(entity_id,entity_type,canonical_name,country_code,created_at,updated_at) "
            "VALUES('club-provisional-2','club','Example Cricket Club - Possible Match','AU','2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_source_records(source_record_id,source_id,entity_id,external_id,source_url,observed_at,checked_at,verification_state,confidence_score,raw_record_json,ingested_at) "
            "VALUES('record-asc-1','src-asc','sport-cricket','cricket-01','https://www.sportaus.gov.au/','2026-12-20','2026-12-22','source_recorded_unverified',0.8,'{}','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_source_records(source_record_id,source_id,entity_id,external_id,ingested_at) "
            "VALUES('record-state-1','src-state','club-provisional-1','club-01','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entity_aliases(alias_id,entity_id,alias_text,locale,alias_type,source_record_id,created_at) "
            "VALUES('alias-cricket-1','sport-cricket','Cricket','en-AU','alternate','record-asc-1','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entity_field_evidence(evidence_id,entity_id,field_key,source_record_id,evidence_note,verification_state,confidence_score,checked_at,created_at) "
            "VALUES('evidence-1','sport-cricket','canonical_name','record-asc-1','Official source record','source_recorded_unverified',0.8,'2026-12-22','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entity_relationships(relationship_id,from_entity_id,to_entity_id,relationship_type,source_record_id,verification_state,created_at) "
            "VALUES('relationship-1','club-provisional-1','sport-cricket','competes_in','record-state-1','source_recorded_unverified','2026-12-22')"
        )
        connection.execute(
            "INSERT INTO sports_entity_merge_reviews(merge_review_id,candidate_entity_id,survivor_entity_id,status,reason,evidence_source_record_id,created_at) "
            "VALUES('merge-review-1','club-provisional-1','club-provisional-2','pending','Possible duplicate; human review required','record-state-1','2026-12-22')"
        )

        # Source IDs are namespaced: the same external ID can exist under two sources.
        connection.execute(
            "INSERT INTO sports_source_records(source_record_id,source_id,entity_id,external_id,ingested_at) "
            "VALUES('record-state-duplicate-label','src-asc','club-provisional-1','club-01','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_source_records(source_record_id,source_id,entity_id,external_id,ingested_at) "
            "VALUES('record-state-duplicate','src-state','club-provisional-1','club-01','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_entities(entity_id,entity_type,canonical_name,created_at,updated_at) "
            "VALUES('bad-entity','unknown','Bad entity','2026-12-22','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_source_records(source_record_id,source_id,entity_id,confidence_score,ingested_at) "
            "VALUES('bad-confidence','src-asc','sport-cricket',1.5,'2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_entity_relationships(relationship_id,from_entity_id,to_entity_id,relationship_type,created_at) "
            "VALUES('bad-self-link','sport-cricket','sport-cricket','part_of','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_entity_merge_reviews(merge_review_id,candidate_entity_id,survivor_entity_id,status,reason,created_at) "
            "VALUES('bad-merge','sport-cricket','club-provisional-2','pending','Different entity types','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "INSERT INTO sports_entity_merge_reviews(merge_review_id,candidate_entity_id,survivor_entity_id,status,reason,created_at) "
            "VALUES('bad-self-merge','club-provisional-1','club-provisional-1','pending','Self merge','2026-12-22')"
        )
        expect_integrity_error(
            connection,
            "UPDATE sports_entities SET entity_id='renamed-id' WHERE entity_id='sport-cricket'"
        )
        expect_integrity_error(
            connection,
            "UPDATE sports_entity_merge_reviews SET status='approved' WHERE merge_review_id='merge-review-1'"
        )
        # A valid human approval is still only a review decision; it does not
        # merge, retire or delete either canonical entity automatically.
        connection.execute(
            "UPDATE sports_entity_merge_reviews SET status='approved', reviewed_at='2026-12-23' "
            "WHERE merge_review_id='merge-review-1'"
        )
        approved_review = connection.execute(
            "SELECT status,reviewed_at FROM sports_entity_merge_reviews WHERE merge_review_id='merge-review-1'"
        ).fetchone()
        if approved_review != ('approved','2026-12-23'):
            raise AssertionError("A valid merge review decision was not recorded")
        # Review state is metadata only; candidate records are not deleted or rewritten.
        before = connection.execute(
            "SELECT entity_id,canonical_name,lifecycle_status FROM sports_entities WHERE entity_id='club-provisional-1'"
        ).fetchone()
        if before != ('club-provisional-1','Example Cricket Club','provisional'):
            raise AssertionError("Provisional candidate was unexpectedly mutated by a merge review")
        survivor = connection.execute(
            "SELECT entity_id,canonical_name,lifecycle_status FROM sports_entities WHERE entity_id='club-provisional-2'"
        ).fetchone()
        if survivor != ('club-provisional-2','Example Cricket Club - Possible Match','provisional'):
            raise AssertionError("Survivor entity was unexpectedly mutated by a merge review")
        if connection.execute("SELECT COUNT(*) FROM sports_entities").fetchone()[0] != 3:
            raise AssertionError("Schema migration must not seed or import canonical entities")

        print("Unified sports data contract passed: migrations, namespaced source IDs, provenance, aliases, relationships, merge-review safety and immutable IDs.")
    finally:
        connection.close()


if __name__ == "__main__":
    try:
        main()
    except (sqlite3.Error, AssertionError) as error:
        print("ERROR: unified sports data validation failed:", error)
        sys.exit(1)
