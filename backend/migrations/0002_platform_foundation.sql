-- SPORTS ONE user identity, personalization and authorization foundation.
-- Requires Cloudflare D1. Existing club_enquiries migration 0001 is unchanged.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS platform_users (
 id TEXT PRIMARY KEY,
 identity_issuer TEXT NOT NULL,
 identity_subject TEXT NOT NULL,
 email_normalized TEXT NOT NULL UNIQUE,
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 100),
 preferred_language TEXT NOT NULL DEFAULT 'en' CHECK(length(preferred_language) BETWEEN 2 AND 12),
 account_status TEXT NOT NULL DEFAULT 'active' CHECK(account_status IN ('active','suspended','deleted')),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 UNIQUE(identity_issuer, identity_subject)
);

CREATE TABLE IF NOT EXISTS user_preferences (
 user_id TEXT PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 primary_field TEXT,
 sports_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(sports_json)),
 skill_level TEXT CHECK(skill_level IS NULL OR skill_level IN ('beginner','intermediate','advanced','professional','recreational')),
 goals_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(goals_json)),
 discover_nearby INTEGER NOT NULL DEFAULT 0 CHECK(discover_nearby IN (0,1)),
 updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS platform_roles (
 id TEXT PRIMARY KEY,
 role_key TEXT NOT NULL UNIQUE,
 display_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_role_assignments (
 user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 role_id TEXT NOT NULL REFERENCES platform_roles(id) ON DELETE RESTRICT,
 granted_by TEXT REFERENCES platform_users(id) ON DELETE SET NULL,
 granted_at TEXT NOT NULL,
 PRIMARY KEY(user_id, role_id)
);

CREATE TABLE IF NOT EXISTS organizations (
 id TEXT PRIMARY KEY,
 organization_type TEXT NOT NULL CHECK(organization_type IN ('club','academy','school','team','league','federation','facility','business','other')),
 name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 180),
 country_code TEXT,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','suspended','archived')),
 created_by TEXT REFERENCES platform_users(id) ON DELETE SET NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organization_memberships (
 organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 membership_role TEXT NOT NULL CHECK(membership_role IN ('owner','admin','coach','staff','member','guardian')),
 membership_status TEXT NOT NULL DEFAULT 'pending' CHECK(membership_status IN ('pending','active','revoked')),
 created_at TEXT NOT NULL,
 PRIMARY KEY(organization_id,user_id)
);

CREATE TABLE IF NOT EXISTS guardian_links (
 guardian_user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 child_user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','verified','rejected','revoked')),
 verified_at TEXT,
 created_at TEXT NOT NULL,
 PRIMARY KEY(guardian_user_id,child_user_id),
 CHECK(guardian_user_id <> child_user_id)
);

CREATE TABLE IF NOT EXISTS user_consents (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 consent_type TEXT NOT NULL CHECK(consent_type IN ('terms','privacy','personalization','health_data','wearables','video_upload','marketing','guardian_processing')),
 policy_version TEXT NOT NULL,
 decision TEXT NOT NULL CHECK(decision IN ('granted','withdrawn')),
 recorded_at TEXT NOT NULL,
 source TEXT NOT NULL DEFAULT 'web'
);

CREATE TABLE IF NOT EXISTS security_audit_events (
 id TEXT PRIMARY KEY,
 actor_user_id TEXT REFERENCES platform_users(id) ON DELETE SET NULL,
 action TEXT NOT NULL,
 target_type TEXT,
 target_id TEXT,
 outcome TEXT NOT NULL CHECK(outcome IN ('success','denied','failure')),
 occurred_at TEXT NOT NULL,
 metadata_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(metadata_json))
);

CREATE INDEX IF NOT EXISTS idx_platform_users_status ON platform_users(account_status);
CREATE INDEX IF NOT EXISTS idx_org_memberships_user_status ON organization_memberships(user_id,membership_status);
CREATE INDEX IF NOT EXISTS idx_org_memberships_org_status ON organization_memberships(organization_id,membership_status);
CREATE INDEX IF NOT EXISTS idx_guardian_links_child_status ON guardian_links(child_user_id,verification_status);
CREATE INDEX IF NOT EXISTS idx_user_consents_user_type_time ON user_consents(user_id,consent_type,recorded_at);
CREATE INDEX IF NOT EXISTS idx_audit_actor_time ON security_audit_events(actor_user_id,occurred_at);
