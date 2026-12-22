-- Organization-scoped reviewer delegation. No delegations are created by migration.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS organization_role_reviewer_delegations (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  reviewer_user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
  delegated_by_user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE RESTRICT,
  can_review INTEGER NOT NULL DEFAULT 1 CHECK(can_review IN (0,1)),
  can_grant INTEGER NOT NULL DEFAULT 0 CHECK(can_grant IN (0,1)),
  can_revoke INTEGER NOT NULL DEFAULT 0 CHECK(can_revoke IN (0,1)),
  created_at TEXT NOT NULL,
  expires_at TEXT,
  revoked_at TEXT,
  UNIQUE(organization_id, reviewer_user_id),
  CHECK(can_grant <= can_review),
  CHECK(can_revoke <= can_review),
  CHECK(expires_at IS NULL OR expires_at > created_at),
  CHECK(revoked_at IS NULL OR revoked_at >= created_at)
);

CREATE INDEX IF NOT EXISTS idx_org_role_reviewer_active
 ON organization_role_reviewer_delegations(organization_id, reviewer_user_id, revoked_at, expires_at);

INSERT OR IGNORE INTO platform_permissions (permission_key, description, sensitivity)
VALUES ('organization.role_reviewer.delegate', 'Delegate organization-scoped role review authority as an active owner or admin', 'restricted');
