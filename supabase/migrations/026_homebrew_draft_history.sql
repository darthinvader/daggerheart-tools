-- ============================================================================
-- 026 — Homebrew draft visibility + linear revision history
--
-- 1. Replace the visibility enum with ('private', 'draft', 'public').
--    campaign_only is retired; existing campaign_only rows become private.
-- 2. Drafts behave like private content but signal "work in progress".
--    They are visible to the owner and collaborators (shared = draft/private).
-- 3. Campaign-linked private/draft content remains visible to the campaign GM
--    so the GM can manage what is linked to their campaign.
-- 4. Every meaningful update records a linear revision (name, description,
--    content, tags, visibility). Owners/collaborators always see the
--    history; for released (public) items anyone can read it.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Visibility enum migration
-- ---------------------------------------------------------------------------

ALTER TABLE homebrew_content
  DROP CONSTRAINT IF EXISTS homebrew_content_visibility_check;

ALTER TABLE homebrew_content
  ADD CONSTRAINT homebrew_content_visibility_check
  CHECK (visibility IN ('private', 'draft', 'public'));

-- Retire campaign_only: existing rows become private (owner-only).
UPDATE homebrew_content
SET visibility = 'private'
WHERE visibility = 'campaign_only';

-- ---------------------------------------------------------------------------
-- 2. View helper: remove campaign_only, add draft handling
-- ---------------------------------------------------------------------------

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
        OR EXISTS (
          SELECT 1 FROM homebrew_collaborators c
          WHERE c.homebrew_id = homebrew_content.id
            AND c.user_id = auth.uid()
        )
        OR (
          visibility IN ('private', 'draft')
          AND EXISTS (
            SELECT 1 FROM campaigns
            WHERE campaigns.deleted_at IS NULL
              AND campaigns.id = ANY(homebrew_content.campaign_links)
              AND campaigns.gm_id = auth.uid()
          )
        )
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- 3. RLS policy refresh
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "Homebrew: campaign members can view linked content" ON homebrew_content;

-- Campaign GMs can view private/draft content linked to their campaigns.
CREATE POLICY "Homebrew: campaign GMs can view linked private/draft content"
  ON homebrew_content
  FOR SELECT USING (
    visibility IN ('private', 'draft')
    AND deleted_at IS NULL
    AND owner_id <> auth.uid()
    AND NOT EXISTS (
      SELECT 1 FROM homebrew_collaborators c
      WHERE c.homebrew_id = homebrew_content.id
        AND c.user_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.deleted_at IS NULL
        AND campaigns.id = ANY(homebrew_content.campaign_links)
        AND campaigns.gm_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- 4. fork_homebrew_content: copies become drafts
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fork_homebrew_content(source_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id UUID;
  source_record homebrew_content%ROWTYPE;
  original_record homebrew_content%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT * INTO source_record
  FROM homebrew_content
  WHERE id = source_id
    AND deleted_at IS NULL
    AND (
      visibility = 'public'
      OR owner_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM homebrew_collaborators c
        WHERE c.homebrew_id = homebrew_content.id
          AND c.user_id = auth.uid()
      )
      OR (
        visibility IN ('private', 'draft')
        AND EXISTS (
          SELECT 1 FROM campaigns
          WHERE campaigns.deleted_at IS NULL
            AND campaigns.id = ANY(homebrew_content.campaign_links)
            AND campaigns.gm_id = auth.uid()
        )
      )
    );

  IF source_record.id IS NULL THEN
    RAISE EXCEPTION 'source_not_found';
  END IF;

  -- Forking a fork: fork the original instead when it is still available.
  IF source_record.forked_from IS NOT NULL THEN
    SELECT * INTO original_record
    FROM homebrew_content
    WHERE id = source_record.forked_from
      AND deleted_at IS NULL
      AND (
        visibility = 'public'
        OR owner_id = auth.uid()
      );

    IF original_record.id IS NOT NULL THEN
      source_record := original_record;
    END IF;
  END IF;

  INSERT INTO homebrew_content (
    owner_id,
    content_type,
    visibility,
    name,
    description,
    content,
    tags,
    forked_from,
    forked_from_name,
    campaign_links
  ) VALUES (
    auth.uid(),
    source_record.content_type,
    'draft',
    source_record.name || ' (Copy)',
    source_record.description,
    source_record.content,
    source_record.tags,
    CASE
      WHEN source_record.forked_from IS NOT NULL AND original_record.id IS NULL
      THEN source_record.forked_from
      ELSE source_record.id
    END,
    CASE
      WHEN source_record.forked_from IS NOT NULL AND original_record.id IS NULL
      THEN COALESCE(source_record.forked_from_name, source_record.name)
      ELSE source_record.name
    END,
    '{}'::uuid[]
  )
  RETURNING id INTO new_id;

  RETURN new_id;
END;
$$;

GRANT EXECUTE ON FUNCTION fork_homebrew_content(UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. get_campaign_homebrew: respect new visibility model
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION get_campaign_homebrew(p_campaign_id UUID)
RETURNS SETOF homebrew_content
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM campaigns
    WHERE id = p_campaign_id
      AND deleted_at IS NULL
      AND (
        gm_id = auth.uid()
        OR players @> jsonb_build_array(jsonb_build_object('id', auth.uid()::text))
      )
  ) THEN
    RAISE EXCEPTION 'campaign_not_found_or_not_member';
  END IF;

  RETURN QUERY
  SELECT *
  FROM homebrew_content
  WHERE deleted_at IS NULL
    AND p_campaign_id = ANY(campaign_links)
    AND (
      visibility = 'public'
      OR owner_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM homebrew_collaborators c
        WHERE c.homebrew_id = homebrew_content.id
          AND c.user_id = auth.uid()
      )
      OR (
        visibility IN ('private', 'draft')
        AND EXISTS (
          SELECT 1 FROM campaigns
          WHERE campaigns.id = p_campaign_id
            AND campaigns.gm_id = auth.uid()
        )
      )
    );
END;
$$;

GRANT EXECUTE ON FUNCTION get_campaign_homebrew(UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- 6. Linear revision history table
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS homebrew_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  homebrew_id UUID NOT NULL REFERENCES homebrew_content(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Snapshot of the content after the change.
  snapshot JSONB NOT NULL,
  -- Short human-readable summary of what changed (e.g. "Released to public").
  change_summary TEXT
);

CREATE INDEX IF NOT EXISTS idx_homebrew_revisions_homebrew
  ON homebrew_revisions(homebrew_id, created_at DESC);

ALTER TABLE homebrew_revisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Homebrew revisions: owner can select"
  ON homebrew_revisions
  FOR SELECT USING (
    is_homebrew_owner(homebrew_id)
  );

CREATE POLICY "Homebrew revisions: collaborators can select"
  ON homebrew_revisions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM homebrew_collaborators c
      WHERE c.homebrew_id = homebrew_revisions.homebrew_id
        AND c.user_id = auth.uid()
    )
  );

-- Released content shows its history to everyone (changes over time are
-- part of the public record of a released item).
CREATE POLICY "Homebrew revisions: public content history is readable"
  ON homebrew_revisions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM homebrew_content hc
      WHERE hc.id = homebrew_revisions.homebrew_id
        AND hc.visibility = 'public'
        AND hc.deleted_at IS NULL
    )
  );

-- ---------------------------------------------------------------------------
-- 7. Revision recording trigger
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION homebrew_record_revision()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only record a revision when user-facing fields actually changed — this
  -- skips noise from counter bumps (fork_count etc.) and soft-delete flips.
  IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NULL AND (
    OLD.name IS DISTINCT FROM NEW.name
    OR OLD.description IS DISTINCT FROM NEW.description
    OR OLD.content IS DISTINCT FROM NEW.content
    OR OLD.tags IS DISTINCT FROM NEW.tags
    OR OLD.visibility IS DISTINCT FROM NEW.visibility
  ) THEN
    INSERT INTO homebrew_revisions (
      homebrew_id,
      created_by,
      snapshot,
      change_summary
    ) VALUES (
      NEW.id,
      auth.uid(),
      jsonb_build_object(
        'name', NEW.name,
        'description', NEW.description,
        'content', NEW.content,
        'tags', NEW.tags,
        'visibility', NEW.visibility
      ),
      CASE
        WHEN OLD.visibility IS DISTINCT FROM NEW.visibility THEN
          'Visibility changed from ' || COALESCE(OLD.visibility, 'unknown') || ' to ' || COALESCE(NEW.visibility, 'unknown')
        WHEN OLD.name IS DISTINCT FROM NEW.name THEN 'Name updated'
        WHEN OLD.description IS DISTINCT FROM NEW.description THEN 'Description updated'
        WHEN OLD.tags IS DISTINCT FROM NEW.tags THEN 'Tags updated'
        ELSE 'Content updated'
      END
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS homebrew_record_revision ON homebrew_content;
CREATE TRIGGER homebrew_record_revision
  AFTER UPDATE ON homebrew_content
  FOR EACH ROW
  EXECUTE FUNCTION homebrew_record_revision();
