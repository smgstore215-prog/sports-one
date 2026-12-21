#!/usr/bin/env python3
"""Validate the D1 migration and key Cloudflare Access JWT guards."""
from pathlib import Path
import sqlite3
import sys

ROOT = Path(__file__).resolve().parents[1]
worker = ROOT / "backend/worker.js"
if not worker.is_file():
    print("ERROR: missing Worker source:", worker.relative_to(ROOT))
    sys.exit(1)

worker_source = worker.read_text(encoding="utf-8")
required_auth_checks = [
    'const issuer = env.CF_ACCESS_TEAM_DOMAIN.replace(/\\/+$/, "");',
    "claims.iss !== issuer",
    'fetch(issuer + "/cdn-cgi/access/certs"',
    "claims.aud.includes(env.CF_ACCESS_AUD)",
    "claims.exp <= Math.floor(Date.now() / 1000)",
    "claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > Math.floor(Date.now() / 1000))",
    "crypto.subtle.verify",
    "Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100",
    'const reference = url.pathname.split("/").pop() || "";',
    "async function readLimitedBody(request, maxBytes)",
    "total += value.byteLength",
    "if (total > maxBytes)",
    "try { await reader.cancel(); } catch {}",
    'new TextDecoder("utf-8", { fatal: true })',
    "readLimitedBody(request, 12000)",
    "readLimitedBody(request, 2048)",
    'if (!allowed.includes(origin)) return null;',
    '"Access-Control-Allow-Origin": origin,',
    'split(";")[0].trim().toLowerCase() !== "application/json"',
    'url.pathname !== "/api/admin/club-enquiries/" + reference',
    "!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reference)",
]
missing_auth_checks = [check for check in required_auth_checks if check not in worker_source]
if missing_auth_checks:
    print("ERROR: Worker Access JWT validation guard missing:", "; ".join(missing_auth_checks))
    sys.exit(1)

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
    print("Validated D1 migration and Worker Access JWT validation guard.")
except (sqlite3.Error, AssertionError) as exc:
    print("ERROR: D1 migration validation failed:", exc)
    sys.exit(1)
finally:
    if "connection" in locals():
        connection.close()
