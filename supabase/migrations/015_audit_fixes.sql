-- ============================================================================
-- 015: Audit Fixes
-- Addresses issues found in comprehensive database audit:
--   1. scheduling_polls RLS too permissive (critical)
--   2. Missing deleted_at guards on homebrew_collections/comments policies (critical)
--   3. Missing updated_at triggers on scheduling_polls, soundboard tables (high)
--   4. Missing search_path on can_view_homebrew_content (high)
--   5. Missing indexes on soundboard/scheduling tables (medium)
-- ============================================================================

-- ============================================================================
-- 1. Fix scheduling_polls RLS (critical)
--    The previous policy allowed ANY authenticated user to SELECT all polls.
--    We restrict it to GM-only and provide a SECURITY DEFINER RPC for
--    share-code lookups (used by the voting page).
-- ============================================================================

DROP POLICY IF EXISTS scheduling_polls_read_by_share_code ON scheduling_polls;

-- GM-only SELECT (already covered by gm_all, but explicit is clearer)
CREATE POLICY scheduling_polls_read_by_share_code
  ON scheduling_polls
  FOR SELECT
  TO authenticated
  USING (gm_id = auth.uid());

-- RPC: Public read by share code for voting page
CREATE OR REPLACE FUNCTION get_scheduling_poll_by_share_code(p_share_code TEXT)
RETURNS TABLE (
  id UUID,
  gm_id UUID,
  campaign_id UUID,
  title TEXT,
  description TEXT,
  status TEXT,
  slots JSONB,
  quorum INT,
  confirmed_slot_id TEXT,
  share_code TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    sp.id,
    sp.gm_id,
    sp.campaign_id,
    sp.title,
    sp.description,
    sp.status,
    sp.slots,
    sp.quorum,
    sp.confirmed_slot_id,
    sp.share_code,
    sp.created_at,
    sp.updated_at
  FROM scheduling_polls sp
  WHERE sp.share_code = p_share_code;
END;
$$;

GRANT EXECUTE ON FUNCTION get_scheduling_poll_by_share_code(TEXT) TO authenticated, anon;

-- ============================================================================
-- 2. Add deleted_at guards to homebrew collections and comments (critical)
--    Prevents UPDATE/DELETE on soft-deleted rows.
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew collections: owner can update" ON homebrew_collections;
CREATE POLICY "Homebrew collections: owner can update" ON homebrew_collections
  FOR UPDATE USING (auth.uid() = owner_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Homebrew collections: owner can delete" ON homebrew_collections;
CREATE POLICY "Homebrew collections: owner can delete" ON homebrew_collections
  FOR DELETE USING (auth.uid() = owner_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Homebrew comments: update by author" ON homebrew_comments;
CREATE POLICY "Homebrew comments: update by author" ON homebrew_comments
  FOR UPDATE USING (auth.uid() = author_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Homebrew comments: delete by author" ON homebrew_comments;
CREATE POLICY "Homebrew comments: delete by author" ON homebrew_comments
  FOR DELETE USING (auth.uid() = author_id AND deleted_at IS NULL);

-- ============================================================================
-- 3. Add updated_at triggers (high)
--    scheduling_polls, soundboard_tracks, soundboard_presets have updated_at
--    columns but no BEFORE UPDATE trigger.
-- ============================================================================

DROP TRIGGER IF EXISTS update_scheduling_polls_updated_at ON scheduling_polls;
CREATE TRIGGER update_scheduling_polls_updated_at
  BEFORE UPDATE ON scheduling_polls
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_soundboard_tracks_updated_at ON soundboard_tracks;
CREATE TRIGGER update_soundboard_tracks_updated_at
  BEFORE UPDATE ON soundboard_tracks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_soundboard_presets_updated_at ON soundboard_presets;
CREATE TRIGGER update_soundboard_presets_updated_at
  BEFORE UPDATE ON soundboard_presets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 4. Add search_path to can_view_homebrew_content (high)
--    Consistent with 014 security fixes for all other helper functions.
-- ============================================================================

CREATE OR REPLACE FUNCTION can_view_homebrew_content(target_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM homebrew_content
    WHERE id = target_id
      AND deleted_at IS NULL
      AND (
        visibility = 'public'
        OR owner_id = auth.uid()
        OR (
          visibility IN ('campaign_only', 'private')
          AND EXISTS (
            SELECT 1 FROM campaigns
            WHERE campaigns.deleted_at IS NULL
              AND campaigns.id = ANY(homebrew_content.campaign_links)
              AND (
                campaigns.gm_id = auth.uid()
                OR campaigns.players @> jsonb_build_array(jsonb_build_object('id', auth.uid()::text))
              )
          )
        )
      )
  );
$$;

-- ============================================================================
-- 5. Add missing indexes (medium)
-- ============================================================================

-- Soundboard: filter by campaign
CREATE INDEX IF NOT EXISTS idx_soundboard_tracks_campaign_id
  ON soundboard_tracks (campaign_id);

CREATE INDEX IF NOT EXISTS idx_soundboard_presets_campaign_id
  ON soundboard_presets (campaign_id);

-- Scheduling: filter by campaign
CREATE INDEX IF NOT EXISTS idx_scheduling_polls_campaign_id
  ON scheduling_polls (campaign_id);

-- Campaign sessions: filter by status
CREATE INDEX IF NOT EXISTS idx_campaign_sessions_status
  ON campaign_sessions (status);

-- Characters: join by current session
CREATE INDEX IF NOT EXISTS idx_characters_current_session_id
  ON characters (current_session_id)
  WHERE current_session_id IS NOT NULL;

-- ============================================================================
-- Audit fixes complete.
-- ============================================================================
