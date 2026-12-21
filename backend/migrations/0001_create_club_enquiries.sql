CREATE TABLE IF NOT EXISTS club_enquiries (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 reference TEXT NOT NULL UNIQUE,
 club_name TEXT NOT NULL,
 participant_name TEXT NOT NULL,
 email TEXT NOT NULL,
 enquiry_type TEXT NOT NULL,
 age_group TEXT NOT NULL DEFAULT '',
 message TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_club_enquiries_created_at ON club_enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_club_enquiries_status ON club_enquiries (status, created_at DESC);
