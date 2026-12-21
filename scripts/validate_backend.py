#!/usr/bin/env python3
"""Validate the D1 migration by applying it to an in-memory SQLite database."""
from pathlib import Path
import sqlite3
import sys

ROOT = Path(__file__).resolve().parents[1]
migration = ROOT / "backend/migrations/0001_create_club_enquiries.sql"
if not migration.is_file():
    print("ERROR: missing D1 migration:", migration.relative_to(ROOT))
    sys.exit(1)

try:
    connection = sqlite3.connect(":memory:")
    connection.executescript(migration.read_text(encoding="utf-8"))
    columns = {row[1]: row for row in connection.execute("PRAGMA table_info(club_enquiries)")}
    required = {"id", "reference", "club_name", "participant_name", "email",
                "enquiry_type", "age_group", "message", "status", "created_at"}
    missing = required - columns.keys()
    if missing:
        raise AssertionError("missing columns: " + ", ".join(sorted(missing)))
    indexes = {row[1] for row in connection.execute("PRAGMA index_list(club_enquiries)")}
    expected_indexes = {"idx_club_enquiries_created_at", "idx_club_enquiries_status"}
    if not expected_indexes.issubset(indexes):
        raise AssertionError("missing indexes: " + ", ".join(sorted(expected_indexes - indexes)))
    connection.execute(
        "INSERT INTO club_enquiries (reference, club_name, participant_name, email, enquiry_type, created_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        ("test-reference", "Test Club", "Test Person", "test@example.com", "General enquiry", "2026-01-01T00:00:00Z")
    )
    try:
        connection.execute("UPDATE club_enquiries SET status='invalid' WHERE reference='test-reference'")
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("status CHECK constraint did not reject an invalid value")
    print("Validated D1 migration: table columns, indexes, insert and status constraint.")
except (sqlite3.Error, AssertionError) as exc:
    print("ERROR: D1 migration validation failed:", exc)
    sys.exit(1)
finally:
    if "connection" in locals():
        connection.close()
