-- SPORTS ONE role lifecycle and permission registry.
-- Additive migration: does not grant any role or permission to an existing account.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS role_requests (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 role_id TEXT NOT NULL REFERENCES platform_roles(id) ON DELETE RESTRICT,
 organization_id TEXT REFERENCES organizations(id) ON DELETE SET NULL,
 requested_scope TEXT NOT NULL DEFAULT 'global' CHECK(requested_scope IN ('global','organization')),
 evidence_reference TEXT,
 applicant_note TEXT NOT NULL DEFAULT '' CHECK(length(applicant_note) <= 2000),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled','expired')),
 reviewed_by TEXT REFERENCES platform_users(id) ON DELETE SET NULL,
 reviewed_at TEXT,
 reviewer_note TEXT NOT NULL DEFAULT '' CHECK(length(reviewer_note) <= 2000),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 CHECK((requested_scope = 'global' AND organization_id IS NULL) OR
       (requested_scope = 'organization' AND organization_id IS NOT NULL)),
 CHECK((status = 'pending' AND reviewed_at IS NULL AND reviewed_by IS NULL) OR
       (status <> 'pending' AND reviewed_at IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_role_requests_one_pending
 ON role_requests(user_id, role_id, ifnull(organization_id, ''))
 WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_role_requests_review_queue
 ON role_requests(status, created_at);
CREATE INDEX IF NOT EXISTS idx_role_requests_user_history
 ON role_requests(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS platform_permissions (
 permission_key TEXT PRIMARY KEY,
 description TEXT NOT NULL,
 sensitivity TEXT NOT NULL DEFAULT 'standard'
   CHECK(sensitivity IN ('standard','sensitive','restricted'))
);

CREATE TABLE IF NOT EXISTS role_permission_grants (
 role_id TEXT NOT NULL REFERENCES platform_roles(id) ON DELETE CASCADE,
 permission_key TEXT NOT NULL REFERENCES platform_permissions(permission_key) ON DELETE CASCADE,
 PRIMARY KEY(role_id, permission_key)
);

-- Scope metadata is separate from role identity. Organization membership remains
-- an independent mandatory check for organization-scoped operations.
CREATE TABLE IF NOT EXISTS role_assignment_scopes (
 user_id TEXT NOT NULL,
 role_id TEXT NOT NULL,
 scope_type TEXT NOT NULL CHECK(scope_type IN ('global','organization','resource')),
 scope_id TEXT NOT NULL DEFAULT '',
 granted_at TEXT NOT NULL,
 expires_at TEXT,
 revoked_at TEXT,
 PRIMARY KEY(user_id, role_id, scope_type, scope_id),
 FOREIGN KEY(user_id, role_id) REFERENCES user_role_assignments(user_id, role_id) ON DELETE CASCADE,
 CHECK((scope_type = 'global' AND scope_id = '') OR
       (scope_type <> 'global' AND length(scope_id) > 0)),
 CHECK(expires_at IS NULL OR expires_at > granted_at),
 CHECK(revoked_at IS NULL OR revoked_at >= granted_at)
);
CREATE INDEX IF NOT EXISTS idx_role_scope_active
 ON role_assignment_scopes(user_id, role_id, revoked_at, expires_at);

-- Seed the canonical role catalogue. These are definitions, not assignments.
INSERT OR IGNORE INTO platform_roles (id, role_key, display_name) VALUES
 ('visitor','visitor','Visitor'),
 ('athlete','athlete','Athlete / player'),
 ('parent_guardian','parent_guardian','Parent / guardian'),
 ('fan','fan','Fan / supporter'),
 ('coach','coach','Coach / trainer'),
 ('academy','academy','Academy / school'),
 ('club_manager','club_manager','Club / team manager'),
 ('event_organizer','event_organizer','Event / tournament organizer'),
 ('referee','referee','Referee / match official'),
 ('sports_professional','sports_professional','Sports professional / specialist'),
 ('facility_provider','facility_provider','Facility / service provider'),
 ('marketplace_seller','marketplace_seller','Marketplace seller / business owner'),
 ('advertiser_sponsor','advertiser_sponsor','Advertiser / sponsor / brand partner'),
 ('volunteer','volunteer','Volunteer'),
 ('moderator','moderator','Moderator / support agent'),
 ('platform_admin','platform_admin','Platform administrator'),
 ('super_admin','super_admin','Super administrator');

INSERT OR IGNORE INTO platform_permissions (permission_key, description, sensitivity) VALUES
 ('profile.read.self','Read own account profile','standard'),
 ('profile.update.self','Update own account profile','standard'),
 ('preferences.read.self','Read own personalization preferences','standard'),
 ('preferences.update.self','Update own personalization preferences','standard'),
 ('athlete.profile.read.self','Read own athlete profile','standard'),
 ('athlete.profile.update.self','Update own athlete profile','standard'),
 ('training.plan.read.self','Read own training plans','standard'),
 ('training.plan.manage.self','Manage own training plans','standard'),
 ('fan.follow.manage.self','Manage own follows and favourites','standard'),
 ('organization.read.member','Read an organization where membership is active','standard'),
 ('organization.manage.owned','Manage an organization the actor owns','sensitive'),
 ('team.roster.read.assigned','Read assigned team roster','sensitive'),
 ('team.roster.manage.assigned','Manage assigned team roster','sensitive'),
 ('event.manage.owned','Manage owned or delegated events','sensitive'),
 ('facility.listing.manage.owned','Manage own facility listings','sensitive'),
 ('marketplace.catalog.manage.owned','Manage own marketplace catalogue','sensitive'),
 ('role.request.self','Request an additional role','standard'),
 ('role.review.delegated','Review role requests when explicitly delegated','restricted'),
 ('role.assign.delegated','Grant scoped roles when explicitly delegated','restricted'),
 ('role.revoke.delegated','Revoke scoped roles when explicitly delegated','restricted'),
 ('healthdata.read.self','Read own health-related records','sensitive'),
 ('healthdata.share.explicit-consent','Share health data under explicit consent','restricted'),
 ('guardian.childdata.read.verified-link','Read permitted linked-child data after verification','restricted'),
 ('audit.read.delegated','Read audit events when explicitly delegated','restricted'),
 ('admin.configuration.manage.delegated','Manage platform configuration when explicitly delegated','restricted');

-- Baseline self-service grants only. Sensitive/admin permissions require a
-- separately reviewed grant and are intentionally absent from these defaults.
INSERT OR IGNORE INTO role_permission_grants (role_id, permission_key) VALUES
 ('athlete','profile.read.self'),
 ('athlete','profile.update.self'),
 ('athlete','preferences.read.self'),
 ('athlete','preferences.update.self'),
 ('athlete','athlete.profile.read.self'),
 ('athlete','athlete.profile.update.self'),
 ('athlete','training.plan.read.self'),
 ('athlete','training.plan.manage.self'),
 ('fan','profile.read.self'),
 ('fan','profile.update.self'),
 ('fan','preferences.read.self'),
 ('fan','preferences.update.self'),
 ('fan','fan.follow.manage.self'),
 ('coach','profile.read.self'),
 ('coach','profile.update.self'),
 ('coach','preferences.read.self'),
 ('coach','preferences.update.self'),
 ('parent_guardian','profile.read.self'),
 ('parent_guardian','profile.update.self'),
 ('parent_guardian','preferences.read.self'),
 ('parent_guardian','preferences.update.self'),
 ('volunteer','profile.read.self'),
 ('volunteer','profile.update.self'),
 ('volunteer','preferences.read.self'),
 ('volunteer','preferences.update.self');

