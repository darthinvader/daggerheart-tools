-- ============================================================================
-- 017: Rules reading progress (player + GM tracks per user)
-- Stores which rules sections a user has read, synced from local storage on login.
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE rules_progress_track AS ENUM ('player', 'gm');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS rules_reading_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track rules_progress_track NOT NULL,
  page_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, track, page_id, section_id)
);

CREATE INDEX IF NOT EXISTS idx_rules_reading_progress_user_track
  ON rules_reading_progress (user_id, track);

CREATE INDEX IF NOT EXISTS idx_rules_reading_progress_user_page
  ON rules_reading_progress (user_id, page_id);

ALTER TABLE rules_reading_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Rules progress: owner can select" ON rules_reading_progress;
DROP POLICY IF EXISTS "Rules progress: owner can insert" ON rules_reading_progress;
DROP POLICY IF EXISTS "Rules progress: owner can update" ON rules_reading_progress;
DROP POLICY IF EXISTS "Rules progress: owner can delete" ON rules_reading_progress;

CREATE POLICY "Rules progress: owner can select" ON rules_reading_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Rules progress: owner can insert" ON rules_reading_progress
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Rules progress: owner can update" ON rules_reading_progress
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Rules progress: owner can delete" ON rules_reading_progress
  FOR DELETE USING (auth.uid() = user_id);
