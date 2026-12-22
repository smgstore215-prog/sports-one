-- SPORTS ONE canonical sports entities and provenance foundation.
-- Schema only: no existing club rows are imported and no canonical IDs are assigned.
-- All source records remain reviewable; merge decisions never perform destructive merges.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sports_data_sources (
  source_id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL CHECK(length(source_name) BETWEEN 2 AND 180),
  source_type TEXT NOT NULL CHECK(source_type IN ('government','governing_body','club','competition','commercial_provider','community','internal','other')),
  source_url TEXT,
  rights_status TEXT NOT NULL DEFAULT 'unknown' CHECK(rights_status IN ('unknown','review_pending','approved','restricted','prohibited')),
  notes TEXT NOT NULL DEFAULT '' CHECK(length(notes) <= 2000),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK(source_url IS NULL OR (source_url LIKE 'https://%' OR source_url LIKE 'http://%'))
);

CREATE TABLE IF NOT EXISTS sports_entities (
  entity_id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK(entity_type IN ('sport','discipline','organisation','club','team','person','venue','competition','event','governing_body')),
  canonical_name TEXT NOT NULL CHECK(length(trim(canonical_name)) BETWEEN 1 AND 180),
  country_code TEXT CHECK(country_code IS NULL OR (length(country_code)=2 AND country_code=upper(country_code))),
  lifecycle_status TEXT NOT NULL DEFAULT 'provisional' CHECK(lifecycle_status IN ('provisional','active','retired')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  retired_at TEXT,
  CHECK((lifecycle_status='retired' AND retired_at IS NOT NULL) OR (lifecycle_status<>'retired' AND retired_at IS NULL))
);

CREATE INDEX IF NOT EXISTS idx_sports_entities_type_status
 ON sports_entities(entity_type,lifecycle_status,country_code);

CREATE TRIGGER IF NOT EXISTS trg_sports_entities_immutable_id
BEFORE UPDATE OF entity_id ON sports_entities
WHEN NEW.entity_id <> OLD.entity_id
BEGIN
  SELECT RAISE(ABORT,'canonical entity IDs are immutable');
END;

CREATE TABLE IF NOT EXISTS sports_source_records (
  source_record_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sports_data_sources(source_id) ON DELETE RESTRICT,
  entity_id TEXT REFERENCES sports_entities(entity_id) ON DELETE RESTRICT,
  external_id TEXT,
  source_url TEXT,
  observed_at TEXT,
  checked_at TEXT,
  verification_state TEXT NOT NULL DEFAULT 'source_recorded_unverified'
    CHECK(verification_state IN ('unreviewed','source_recorded_unverified','verified','stale','conflicted','rejected')),
  confidence_score REAL CHECK(confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
  raw_record_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(raw_record_json)),
  ingested_at TEXT NOT NULL,
  CHECK(source_url IS NULL OR (source_url LIKE 'https://%' OR source_url LIKE 'http://%')),
  CHECK(checked_at IS NULL OR observed_at IS NULL OR checked_at >= observed_at),
  CHECK(verification_state <> 'verified' OR checked_at IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_sports_source_external_identity
 ON sports_source_records(source_id,external_id) WHERE external_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sports_source_entity_state
 ON sports_source_records(entity_id,verification_state,checked_at);

CREATE TABLE IF NOT EXISTS sports_entity_aliases (
  alias_id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL REFERENCES sports_entities(entity_id) ON DELETE CASCADE,
  alias_text TEXT NOT NULL CHECK(length(trim(alias_text)) BETWEEN 1 AND 180),
  locale TEXT NOT NULL DEFAULT 'en-AU' CHECK(length(locale) BETWEEN 2 AND 12),
  alias_type TEXT NOT NULL DEFAULT 'alternate' CHECK(alias_type IN ('alternate','former_name','abbreviation','transliteration','provider_label','local_name')),
  source_record_id TEXT REFERENCES sports_source_records(source_record_id) ON DELETE SET NULL,
  valid_from TEXT,
  valid_to TEXT,
  created_at TEXT NOT NULL,
  CHECK(valid_to IS NULL OR valid_from IS NULL OR valid_to >= valid_from)
);

CREATE INDEX IF NOT EXISTS idx_sports_alias_lookup
 ON sports_entity_aliases(alias_text,locale,alias_type);
CREATE INDEX IF NOT EXISTS idx_sports_alias_entity
 ON sports_entity_aliases(entity_id);

CREATE TABLE IF NOT EXISTS sports_entity_field_evidence (
  evidence_id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL REFERENCES sports_entities(entity_id) ON DELETE CASCADE,
  field_key TEXT NOT NULL CHECK(length(trim(field_key)) BETWEEN 1 AND 80),
  source_record_id TEXT NOT NULL REFERENCES sports_source_records(source_record_id) ON DELETE RESTRICT,
  evidence_note TEXT NOT NULL DEFAULT '' CHECK(length(evidence_note) <= 1000),
  verification_state TEXT NOT NULL DEFAULT 'source_recorded_unverified'
    CHECK(verification_state IN ('unreviewed','source_recorded_unverified','verified','stale','conflicted','rejected')),
  confidence_score REAL CHECK(confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
  checked_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sports_field_evidence_entity_field
 ON sports_entity_field_evidence(entity_id,field_key,verification_state);

CREATE TABLE IF NOT EXISTS sports_entity_relationships (
  relationship_id TEXT PRIMARY KEY,
  from_entity_id TEXT NOT NULL REFERENCES sports_entities(entity_id) ON DELETE RESTRICT,
  to_entity_id TEXT NOT NULL REFERENCES sports_entities(entity_id) ON DELETE RESTRICT,
  relationship_type TEXT NOT NULL CHECK(relationship_type IN ('alias_of','part_of','affiliated_with','governed_by','member_of','operates','hosts','participates_in','competes_in','parent_of','successor_to','located_at')),
  valid_from TEXT,
  valid_to TEXT,
  source_record_id TEXT REFERENCES sports_source_records(source_record_id) ON DELETE RESTRICT,
  verification_state TEXT NOT NULL DEFAULT 'source_recorded_unverified'
    CHECK(verification_state IN ('unreviewed','source_recorded_unverified','verified','stale','conflicted','rejected')),
  created_at TEXT NOT NULL,
  CHECK(from_entity_id <> to_entity_id),
  CHECK(valid_to IS NULL OR valid_from IS NULL OR valid_to >= valid_from)
);

CREATE INDEX IF NOT EXISTS idx_sports_relationship_from
 ON sports_entity_relationships(from_entity_id,relationship_type,verification_state);
CREATE INDEX IF NOT EXISTS idx_sports_relationship_to
 ON sports_entity_relationships(to_entity_id,relationship_type,verification_state);

CREATE TABLE IF NOT EXISTS sports_entity_merge_reviews (
  merge_review_id TEXT PRIMARY KEY,
  candidate_entity_id TEXT NOT NULL REFERENCES sports_entities(entity_id) ON DELETE RESTRICT,
  survivor_entity_id TEXT NOT NULL REFERENCES sports_entities(entity_id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','reversed')),
  reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 2000),
  evidence_source_record_id TEXT REFERENCES sports_source_records(source_record_id) ON DELETE RESTRICT,
  reviewer_user_id TEXT REFERENCES platform_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  CHECK(candidate_entity_id <> survivor_entity_id),
  CHECK((status='pending' AND reviewed_at IS NULL) OR (status<>'pending' AND reviewed_at IS NOT NULL))
);

CREATE TRIGGER IF NOT EXISTS trg_sports_merge_same_entity_type_insert
BEFORE INSERT ON sports_entity_merge_reviews
WHEN (SELECT entity_type FROM sports_entities WHERE entity_id=NEW.candidate_entity_id)
     IS NOT (SELECT entity_type FROM sports_entities WHERE entity_id=NEW.survivor_entity_id)
BEGIN
  SELECT RAISE(ABORT,'merge candidates must have the same entity type');
END;

CREATE TRIGGER IF NOT EXISTS trg_sports_merge_same_entity_type_update
BEFORE UPDATE OF candidate_entity_id,survivor_entity_id ON sports_entity_merge_reviews
WHEN (SELECT entity_type FROM sports_entities WHERE entity_id=NEW.candidate_entity_id)
     IS NOT (SELECT entity_type FROM sports_entities WHERE entity_id=NEW.survivor_entity_id)
BEGIN
  SELECT RAISE(ABORT,'merge candidates must have the same entity type');
END;

CREATE INDEX IF NOT EXISTS idx_sports_merge_review_queue
 ON sports_entity_merge_reviews(status,created_at);
