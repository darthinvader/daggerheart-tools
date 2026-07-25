-- ============================================================================
-- 025 — Homebrew sharing & fork robustness
--
-- 1. forked_from_name: durable attribution snapshot so forks keep a readable
--    "Forked from <name>" even after the original is deleted.
-- 2. Fork attribution + fork_count maintained by triggers so BOTH fork paths
--    (RPC fork_homebrew_content and the ?forkFrom= create flow) behave the
--    same. The RPC previously incremented fork_count itself — removed below.
-- 3. homebrew_collaborators: share content with another user as viewer or
--    co-author (editor). RLS uses the SECURITY DEFINER is_homebrew_owner()
--    helper to avoid the mutual-policy recursion trap between
--    homebrew_content and homebrew_collaborators.
-- 4. fork_homebrew_content: forking a fork now redirects to the original when
--    it is still available, and is allowed when the original was deleted
--    (lineage is preserved via forked_from / forked_from_name).
-- 5. Ownership is immutable: homebrew_protect_owner blocks owner_id changes.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Ownership helper (breaks RLS recursion between the two tables)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION is_homebrew_owner(p_homebrew_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM homebrew_content
    WHERE id = p_homebrew_id
      AND owner_id = auth.uid()
  );
$$;

GRANT EXECUTE ON FUNCTION is_homebrew_owner(UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- 1. Attribution snapshot column
-- ---------------------------------------------------------------------------

ALTER TABLE homebrew_content
  ADD COLUMN IF NOT EXISTS forked_from_name TEXT;

-- Backfill existing forks from their (still present) originals.
UPDATE homebrew_content child
SET forked_from_name = parent.name
FROM homebrew_content parent
WHERE child.forked_from = parent.id
  AND child.forked_from_name IS NULL;

-- ---------------------------------------------------------------------------
-- 2. Fork attribution + count triggers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION homebrew_fork_attribution()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.forked_from IS NOT NULL AND NEW.forked_from_name IS NULL THEN
    SELECT name INTO NEW.forked_from_name
    FROM homebrew_content
    WHERE id = NEW.forked_from;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS homebrew_fork_attribution ON homebrew_content;
CREATE TRIGGER homebrew_fork_attribution
  BEFORE INSERT ON homebrew_content
  FOR EACH ROW EXECUTE FUNCTION homebrew_fork_attribution();

CREATE OR REPLACE FUNCTION homebrew_fork_count_on_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.forked_from IS NOT NULL THEN
    UPDATE homebrew_content
    SET fork_count = fork_count + 1
    WHERE id = NEW.forked_from
      AND deleted_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS homebrew_fork_count_on_insert ON homebrew_content;
CREATE TRIGGER homebrew_fork_count_on_insert
  AFTER INSERT ON homebrew_content
  FOR EACH ROW EXECUTE FUNCTION homebrew_fork_count_on_insert();

-- Ownership never changes hands (collaborators edit, they don't take over).
CREATE OR REPLACE FUNCTION homebrew_protect_owner()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.owner_id <> OLD.owner_id THEN
    RAISE EXCEPTION 'owner_cannot_change';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS homebrew_protect_owner ON homebrew_content;
CREATE TRIGGER homebrew_protect_owner
  BEFORE UPDATE ON homebrew_content
  FOR EACH ROW EXECUTE FUNCTION homebrew_protect_owner();

-- ---------------------------------------------------------------------------
-- 3. fork_homebrew_content — redirect forks-of-forks, drop manual count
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
    );

  IF source_record.id IS NULL THEN
    RAISE EXCEPTION 'source_not_found';
  END IF;

  -- Forking a fork: fork the original instead when it is still available.
  -- When the original is gone, fork this copy and preserve its lineage.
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
    'private',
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

  -- fork_count and forked_from_name are maintained by triggers.
  RETURN new_id;
END;
$$;

GRANT EXECUTE ON FUNCTION fork_homebrew_content(UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- 4. Collaborators table
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS homebrew_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  homebrew_id UUID NOT NULL REFERENCES homebrew_content(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('viewer', 'editor')),
  -- Snapshot of the invitee's identity at invite time for display purposes.
  email TEXT NOT NULL,
  display_name TEXT,
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (homebrew_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_homebrew_collaborators_user
  ON homebrew_collaborators(user_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_collaborators_homebrew
  ON homebrew_collaborators(homebrew_id);

ALTER TABLE homebrew_collaborators ENABLE ROW LEVEL SECURITY;

-- Members see their own row; the owner (and inviter) sees every row.
CREATE POLICY "Homebrew collaborators: visible to owner and members"
  ON homebrew_collaborators
  FOR SELECT USING (
    user_id = auth.uid()
    OR invited_by = auth.uid()
    OR is_homebrew_owner(homebrew_id)
  );

-- Only the content owner manages collaborators (the RPCs below enforce the
-- same checks for SECURITY DEFINER writes).
CREATE POLICY "Homebrew collaborators: owner inserts" ON homebrew_collaborators
  FOR INSERT WITH CHECK (is_homebrew_owner(homebrew_id));

CREATE POLICY "Homebrew collaborators: owner updates role" ON homebrew_collaborators
  FOR UPDATE USING (is_homebrew_owner(homebrew_id));

CREATE POLICY "Homebrew collaborators: owner or self removes" ON homebrew_collaborators
  FOR DELETE USING (
    user_id = auth.uid()
    OR is_homebrew_owner(homebrew_id)
  );

-- Collaborators can view the shared content even when it is private.
CREATE POLICY "Homebrew: collaborators can view shared content"
  ON homebrew_content
  FOR SELECT USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM homebrew_collaborators c
      WHERE c.homebrew_id = homebrew_content.id
        AND c.user_id = auth.uid()
    )
  );

-- Editors (co-authors) can update shared content. Owner changes are blocked
-- separately by the homebrew_protect_owner trigger.
CREATE POLICY "Homebrew: editors can update shared content"
  ON homebrew_content
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM homebrew_collaborators c
      WHERE c.homebrew_id = homebrew_content.id
        AND c.user_id = auth.uid()
        AND c.role = 'editor'
    )
  )
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM homebrew_collaborators c
      WHERE c.homebrew_id = homebrew_content.id
        AND c.user_id = auth.uid()
        AND c.role = 'editor'
    )
  );

-- ---------------------------------------------------------------------------
-- 5. Sharing RPCs
-- ---------------------------------------------------------------------------

-- Look up a user by email so owners can invite collaborators without UUIDs.
CREATE OR REPLACE FUNCTION lookup_user_by_email(p_email TEXT)
RETURNS TABLE (id UUID, email TEXT, display_name TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  RETURN QUERY
  SELECT u.id,
         u.email::TEXT,
         COALESCE(
           u.raw_user_meta_data ->> 'display_name',
           u.raw_user_meta_data ->> 'full_name',
           u.raw_user_meta_data ->> 'name',
           split_part(u.email::TEXT, '@', 1)
         ) AS display_name
  FROM auth.users u
  WHERE lower(u.email) = lower(trim(p_email))
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION lookup_user_by_email(TEXT) TO authenticated;

-- Add (or re-role) a collaborator by email. Owner only; no self-invites.
CREATE OR REPLACE FUNCTION add_homebrew_collaborator(
  p_homebrew_id UUID,
  p_email TEXT,
  p_role TEXT DEFAULT 'viewer'
)
RETURNS homebrew_collaborators
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target_id UUID;
  v_target_email TEXT;
  v_target_name TEXT;
  v_row homebrew_collaborators%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF p_role NOT IN ('viewer', 'editor') THEN
    RAISE EXCEPTION 'invalid_role';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM homebrew_content
    WHERE id = p_homebrew_id
      AND owner_id = auth.uid()
      AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'not_found_or_not_owner';
  END IF;

  SELECT u.id,
         u.email::TEXT,
         COALESCE(
           u.raw_user_meta_data ->> 'display_name',
           u.raw_user_meta_data ->> 'full_name',
           u.raw_user_meta_data ->> 'name',
           split_part(u.email::TEXT, '@', 1)
         )
  INTO v_target_id, v_target_email, v_target_name
  FROM auth.users u
  WHERE lower(u.email) = lower(trim(p_email))
  LIMIT 1;

  IF v_target_id IS NULL THEN
    RAISE EXCEPTION 'user_not_found';
  END IF;

  IF v_target_id = auth.uid() THEN
    RAISE EXCEPTION 'cannot_share_with_yourself';
  END IF;

  INSERT INTO homebrew_collaborators (
    homebrew_id,
    user_id,
    role,
    email,
    display_name,
    invited_by
  )
  VALUES (
    p_homebrew_id,
    v_target_id,
    p_role,
    v_target_email,
    v_target_name,
    auth.uid()
  )
  ON CONFLICT (homebrew_id, user_id)
  DO UPDATE SET role = EXCLUDED.role
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION add_homebrew_collaborator(UUID, TEXT, TEXT) TO authenticated;

-- Remove a collaborator; the owner can remove anyone, members can remove themselves.
CREATE OR REPLACE FUNCTION remove_homebrew_collaborator(
  p_homebrew_id UUID,
  p_user_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  DELETE FROM homebrew_collaborators
  WHERE homebrew_id = p_homebrew_id
    AND user_id = p_user_id
    AND (
      p_user_id = auth.uid()
      OR is_homebrew_owner(p_homebrew_id)
    );

  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found_or_not_allowed';
  END IF;

  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION remove_homebrew_collaborator(UUID, UUID) TO authenticated;
