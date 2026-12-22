-- Make source-rights review evidence append-only.
-- Corrections must be recorded as a new review event, never by rewriting history.
CREATE TRIGGER IF NOT EXISTS trg_sports_source_rights_reviews_no_update
BEFORE UPDATE ON sports_data_source_rights_reviews
BEGIN
  SELECT RAISE(ABORT,'source rights review audit records are immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_sports_source_rights_reviews_no_delete
BEFORE DELETE ON sports_data_source_rights_reviews
BEGIN
  SELECT RAISE(ABORT,'source rights review audit records cannot be deleted');
END;
