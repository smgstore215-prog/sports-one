-- Append-only audit trail for independent sports data source-rights decisions.
-- A reviewer must differ from the account that originally registered the source.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sports_data_source_rights_reviews (
  review_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sports_data_sources(source_id) ON DELETE RESTRICT,
  reviewer_user_id TEXT NOT NULL REFERENCES platform_users(id) ON DELETE RESTRICT,
  decision TEXT NOT NULL CHECK(decision IN ('approved','restricted','prohibited')),
  notes TEXT NOT NULL DEFAULT '' CHECK(length(notes) <= 2000),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sports_source_rights_reviews_source_time
 ON sports_data_source_rights_reviews(source_id,created_at DESC);
