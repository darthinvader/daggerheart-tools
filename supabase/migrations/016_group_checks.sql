-- =============================================================================
-- 016_group_checks: Group Check System for Daggerheart
-- Per SRD Chapter 2, Action Rolls: When the whole party attempts something
-- together, the GM can call for a group check. Everyone rolls, and if at
-- least half succeed, the group succeeds.
-- =============================================================================

-- 1. Enum for group check status -----------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'group_check_status') THEN
    CREATE TYPE group_check_status AS ENUM (
      'pending',
      'in_progress',
      'completed',
      'cancelled'
    );
  END IF;
END
$$;

-- 2. Group Checks table --------------------------------------------------------
CREATE TABLE IF NOT EXISTS group_checks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  created_by  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       text NOT NULL DEFAULT '',
  description text DEFAULT '',
  difficulty  integer CHECK (difficulty IS NULL OR (difficulty >= 5 AND difficulty <= 30)),
  trait       text,
  status      group_check_status NOT NULL DEFAULT 'pending',
  created_at  timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_group_checks_campaign ON group_checks(campaign_id);
CREATE INDEX IF NOT EXISTS idx_group_checks_status ON group_checks(status);

-- 3. Group Check Rolls table --------------------------------------------------
CREATE TABLE IF NOT EXISTS group_check_rolls (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_check_id  uuid NOT NULL REFERENCES group_checks(id) ON DELETE CASCADE,
  character_id    uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  roll_result     jsonb,
  is_success      boolean GENERATED ALWAYS AS (
    (roll_result->>'total')::int >= (
      SELECT COALESCE(difficulty, 10) FROM group_checks WHERE id = group_check_id
    )
  ) STORED,
  rolled_at       timestamptz NOT NULL DEFAULT now()
);

-- One roll per user per group check
ALTER TABLE group_check_rolls
  ADD CONSTRAINT unique_group_check_roll UNIQUE (group_check_id, user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_group_check_rolls_check ON group_check_rolls(group_check_id);
CREATE INDEX IF NOT EXISTS idx_group_check_rolls_char ON group_check_rolls(character_id);
CREATE INDEX IF NOT EXISTS idx_group_check_rolls_user ON group_check_rolls(user_id);

-- 4. Realtime ---------------------------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE group_checks;
ALTER PUBLICATION supabase_realtime ADD TABLE group_check_rolls;

-- 5. Row Level Security -----------------------------------------------------
ALTER TABLE group_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_check_rolls ENABLE ROW LEVEL SECURITY;

-- Group checks: campaign members can read
CREATE POLICY "Campaign members can read group checks" ON group_checks
  FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM campaign_members WHERE campaign_id = group_checks.campaign_id
    )
  );

-- Group checks: campaign members can create
CREATE POLICY "Campaign members can create group checks" ON group_checks
  FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM campaign_members WHERE campaign_id = group_checks.campaign_id
    )
    AND created_by = auth.uid()
  );

-- Group checks: creator can update
CREATE POLICY "Creator can update group checks" ON group_checks
  FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Group check rolls: campaign members can read
CREATE POLICY "Campaign members can read group check rolls" ON group_check_rolls
  FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM campaign_members cm
      JOIN group_checks gc ON gc.campaign_id = cm.campaign_id
      WHERE gc.id = group_check_id
    )
  );

-- Group check rolls: user can create their own roll
CREATE POLICY "Users can create their own rolls" ON group_check_rolls
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND auth.uid() IN (
      SELECT user_id FROM campaign_members cm
      JOIN group_checks gc ON gc.campaign_id = cm.campaign_id
      WHERE gc.id = group_check_id
    )
  );

-- 6. Function: auto-complete group check when all members have rolled ---------
CREATE OR REPLACE FUNCTION check_group_check_completion()
RETURNS TRIGGER AS $$
DECLARE
  member_count integer;
  roll_count integer;
  success_count integer;
BEGIN
  -- Count campaign members
  SELECT COUNT(*) INTO member_count
  FROM campaign_members
  WHERE campaign_id = (
    SELECT campaign_id FROM group_checks WHERE id = NEW.group_check_id
  );

  -- Count rolls submitted
  SELECT COUNT(*) INTO roll_count
  FROM group_check_rolls
  WHERE group_check_id = NEW.group_check_id;

  -- Count successful rolls
  SELECT COUNT(*) INTO success_count
  FROM group_check_rolls
  WHERE group_check_id = NEW.group_check_id AND is_success = true;

  -- Auto-complete when all members have rolled
  IF roll_count >= member_count THEN
    UPDATE group_checks
    SET status = 'completed',
        completed_at = now()
    WHERE id = NEW.group_check_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on roll insert
DROP TRIGGER IF EXISTS on_group_check_roll ON group_check_rolls;
CREATE TRIGGER on_group_check_roll
  AFTER INSERT ON group_check_rolls
  FOR EACH ROW EXECUTE FUNCTION check_group_check_completion();