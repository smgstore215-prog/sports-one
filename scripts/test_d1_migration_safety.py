#!/usr/bin/env python3
"""Offline safety checks for the ordered SPORTS ONE D1 migration set.

This validates SQLite-compatible schema behaviour. It does not connect to or
claim to validate a remote Cloudflare D1 database.
"""
from pathlib import Path
import re
import sqlite3
import sys

ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = ROOT / "backend" / "migrations"
DESTRUCTIVE_SQL = re.compile(
    r"\b(DROP\s+TABLE|DROP\s+COLUMN|TRUNCATE\s+TABLE|DELETE\s+FROM)\b",
    re.IGNORECASE,
)


def main():
    files = sorted(MIGRATIONS.glob("[0-9][0-9][0-9][0-9]_*.sql"))
    if not files:
        raise AssertionError("No numbered D1 migrations found")
    numbers = [int(path.name[:4]) for path in files]
    expected = list(range(1, len(numbers) + 1))
    if numbers != expected:
        raise AssertionError(f"Migration sequence must be contiguous: found {numbers}")

    for path in files:
        sql = path.read_text(encoding="utf-8")
        if numbers[files.index(path)] >= 5 and DESTRUCTIVE_SQL.search(sql):
            raise AssertionError(f"Potentially destructive SQL requires explicit review: {path.name}")

    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    try:
        for path in files:
            db.executescript(path.read_text(encoding="utf-8"))

        integrity = db.execute("PRAGMA integrity_check").fetchone()[0]
        if integrity != "ok":
            raise AssertionError(f"SQLite integrity check failed: {integrity}")
        fk_errors = db.execute("PRAGMA foreign_key_check").fetchall()
        if fk_errors:
            raise AssertionError(f"Foreign-key violations after migrations: {fk_errors}")

        tables = {r[0] for r in db.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        )}
        required = {
            "sports_data_sources", "sports_entities", "sports_source_records",
            "sports_entity_aliases", "sports_entity_field_evidence",
            "sports_entity_relationships", "sports_entity_merge_reviews",
            "sports_data_source_rights_reviews",
        }
        if not required.issubset(tables):
            raise AssertionError(f"Missing tables: {sorted(required - tables)}")

        # Schema-only migrations must not create/import canonical records.
        for table in required:
            if db.execute(f'SELECT COUNT(*) FROM "{table}"').fetchone()[0] != 0:
                raise AssertionError(f"Unexpected seeded records in {table}")

        # Replaying idempotent feature migrations must not fail or duplicate schema.
        for name in ("0005_unified_sports_data.sql",
                     "0006_sports_data_source_rights_reviews.sql",
                     "0007_immutable_source_rights_review_audit.sql"):
            path = MIGRATIONS / name
            if path.exists():
                db.executescript(path.read_text(encoding="utf-8"))

        # Verify the source-rights audit history cannot be silently rewritten.
        db.execute(
            "INSERT INTO platform_users(id,identity_issuer,identity_subject,email_normalized,display_name,preferred_language,account_status,created_at,updated_at) "
            "VALUES('rights-reviewer','https://issuer.example','rights-reviewer','rights@example.test','Reviewer','en','active','2026-12-22','2026-12-22')"
        )
        db.execute(
            "INSERT INTO sports_data_sources(source_id,source_name,source_type,created_at,updated_at) "
            "VALUES('rights-source','Test source','government','2026-12-22','2026-12-22')"
        )
        db.execute(
            "INSERT INTO sports_data_source_rights_reviews(review_id,source_id,reviewer_user_id,decision,notes,created_at) "
            "VALUES('rights-event-1','rights-source','rights-reviewer','approved','Initial decision','2026-12-22')"
        )
        try:
            db.execute(
                "UPDATE sports_data_source_rights_reviews SET decision='prohibited' WHERE review_id='rights-event-1'"
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise AssertionError("Source-rights review audit rows must reject UPDATE")
        try:
            db.execute(
                "DELETE FROM sports_data_source_rights_reviews WHERE review_id='rights-event-1'"
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise AssertionError("Source-rights review audit rows must reject DELETE")

        # A later decision is a new event, not an overwrite.
        db.execute(
            "INSERT INTO sports_data_source_rights_reviews(review_id,source_id,reviewer_user_id,decision,notes,created_at) "
            "VALUES('rights-event-2','rights-source','rights-reviewer','restricted','New evidence; superseding decision','2026-12-23')"
        )
        count = db.execute(
            "SELECT COUNT(*) FROM sports_data_source_rights_reviews WHERE source_id='rights-source'"
        ).fetchone()[0]
        if count != 2:
            raise AssertionError("New rights decisions must preserve prior audit events")

        print(
            f"D1 migration safety passed: {len(files)} ordered migrations, SQLite integrity, "
            "foreign keys, no seeded sports records, idempotent 0005+ replay and immutable rights-review audit."
        )
    finally:
        db.close()


if __name__ == "__main__":
    try:
        main()
    except (AssertionError, sqlite3.Error) as error:
        print("ERROR: D1 migration safety validation failed:", error)
        sys.exit(1)
