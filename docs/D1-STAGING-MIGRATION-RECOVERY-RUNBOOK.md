# SPORTS ONE — D1 Staging Migration & Recovery Runbook

**Status:** Preparation and offline contract checks only. No Cloudflare staging database, remote migration, backup, restore or production change has been performed by this work.

## 1. Safety boundaries

- Use a dedicated Cloudflare D1 database for staging. Never point staging commands at the production database.
- Do not place database IDs, API tokens, Access secrets or credentials in Git.
- Do not run `wrangler d1 migrations apply --remote` until the target database name/ID, account, environment and backup destination have been independently confirmed.
- Apply migrations in order using Wrangler's migration ledger. Do not manually replay SQL against a remote database.
- A successful GitHub Actions Worker workflow does not prove a Worker deploy or D1 migration occurred; inspect the individual job steps.
- No production deployment or production data import is authorized by this runbook.

## 2. Preflight checklist (staging only)

1. Create or identify a separate D1 database whose name clearly identifies it as staging (for example, `sports-one-staging`).
2. Configure a separate Wrangler staging configuration with its own D1 database ID and binding. Keep the production configuration untouched.
3. Configure a separate Cloudflare Access staging application and test groups. Do not reuse production group membership by default.
4. Record the target account, database name, database ID, Worker environment, migration list and operator in the change ticket.
5. Confirm the staging database is empty or document its existing contents. Never assume it is empty.
6. Export a pre-change backup and store it outside the repository in an access-controlled location. Verify the export file exists and has a non-zero size.
7. Run local checks:
   - `python3 scripts/validate_backend.py`
   - `python3 scripts/test_unified_sports_data.py`
   - `python3 scripts/test_d1_migration_safety.py`
8. Review the exact pending migration list with Wrangler's remote migration listing command for the staging database. Stop if any migration is unexpectedly already applied, missing, or out of order.

## 3. Staging apply and verification

Only after the preflight checklist is signed off by the staging operator:

1. Apply the pending migrations to the explicitly selected staging D1 database using Wrangler and the staging config.
2. Capture the complete command output and migration ledger result in the change ticket.
3. Run read-only schema checks: expected tables, indexes, triggers, foreign keys, and `PRAGMA foreign_key_check` (where supported by the selected D1 tooling).
4. Run the Worker integration tests against staging with test-only identities and non-production records. Confirm Access groups, issuer/audience, origin restrictions and audit writes.
5. Test denied cases: wrong group, missing/invalid Access assertion, wrong origin, source rights not approved, verifier self-review, duplicate self-review and non-Australian entity pair.
6. Test a failed multi-statement/batch operation using disposable staging records and verify the database has no partial write. Record observed D1 behaviour; do not infer it from the SQLite mock.
7. Verify source-rights review history is append-only, and duplicate approval remains non-destructive.
8. Export a post-change backup and retain both before/after exports with checksums and timestamps.

## 4. Recovery and rollback policy

D1 schema changes are treated as **forward-only** unless a migration has a separately reviewed, tested and data-preserving reversal. Do not run an improvised reverse SQL script.

If a migration fails:
1. Stop further writes and preserve logs and the migration ledger.
2. Determine whether Wrangler recorded the migration as applied. Do not manually edit the ledger.
3. If no migration was applied, correct the migration on a new branch, rerun local tests and retry only after review.
4. If a migration was applied partially or produced an unexpected schema, keep the service in maintenance/read-only mode and assess the actual schema and data.
5. Prefer a new forward corrective migration. For data loss/corruption, restore the pre-change export to a separate recovery database first, validate it, and plan a controlled cutover. Do not overwrite production or the original staging database during investigation.
6. Re-run integrity, foreign-key, API, authorization and audit checks before resuming writes.
7. Record the incident, root cause, corrective migration, restored dataset identifier and approval.

A backup is not considered recoverable until a restore has been rehearsed in a separate database. No automatic destructive down-migration is provided for canonical sports records or audit history.

## 5. Current migration set

- `0001`–`0004`: platform and account/role foundations.
- `0005`: canonical sports entities, source records, aliases, evidence, relationships and non-destructive merge review.
- `0006`: independent source-rights review event table.
- `0007`: blocks UPDATE/DELETE of source-rights review audit events; corrections are new events.

The local test suite applies the full migration sequence to SQLite, checks schema integrity and foreign keys, verifies no canonical sports records are seeded, replays idempotent sports-data migrations, and tests immutable source-rights audit history. This is not a substitute for real Cloudflare D1 staging validation.

## 6. Exit criteria

Staging is ready for a separate production-readiness review only when the migration ledger, backup/restore rehearsal, D1 transaction tests, Access authorization tests, API integration tests, audit evidence, monitoring and rollback/recovery record are all complete. Production remains blocked until separately approved.
