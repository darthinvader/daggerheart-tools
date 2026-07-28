-- ============================================================================
-- FUNCTIONS - All functions (final versions) and triggers, dependency order
-- ============================================================================
-- Consolidated from migrations 001-026. Later migrations override earlier
-- ones; this file carries the LAST definition of each function (014/015
-- security + audit fixes, 025 sharing, 026 draft/history).
-- One-shot data-migration helpers (combat grid layout upgrades from
-- 019/020/021) are intentionally omitted: they only rewrite pre-existing rows.
-- ============================================================================

-- ============================================================================
-- Shared Trigger Functions
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Optimistic locking for character sync (offline outbox flush).
CREATE OR REPLACE FUNCTION bump_character_client_revision()
RETURNS TRIGGER AS $$
BEGIN
  NEW.client_revision = COALESCE(OLD.client_revision, 0) + 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Calendar Helper + Calendar Constraints on campaigns
-- ============================================================================

-- Count total events across all calendars in a v2 envelope; handles both
-- v1 (flat events) and v2 (nested calendars) shapes gracefully.
CREATE OR REPLACE FUNCTION calendar_total_event_count(cal jsonb)
RETURNS integer
LANGUAGE sql IMMUTABLE STRICT SET search_path = public AS $$
  SELECT CASE
    WHEN cal ? 'calendars' AND jsonb_typeof(cal->'calendars') = 'array' THEN
      COALESCE(
        (SELECT SUM(jsonb_array_length(elem->'events'))::int
         FROM jsonb_array_elements(cal->'calendars') AS elem
         WHERE elem ? 'events'
           AND jsonb_typeof(elem->'events') = 'array'),
        0)
    WHEN cal ? 'events' AND jsonb_typeof(cal->'events') = 'array' THEN
      jsonb_array_length(cal->'events')
    ELSE 0
  END;
$$;

-- Max 10 calendars per campaign (v2 envelope).
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS calendar_max_calendars;
ALTER TABLE campaigns ADD CONSTRAINT calendar_max_calendars
  CHECK (
    calendar IS NULL
    OR NOT (calendar ? 'calendars')
    OR (
      jsonb_typeof(calendar->'calendars') = 'array'
      AND jsonb_array_length(calendar->'calendars') <= 10
    )
  );

-- Total events across all calendars <= 2000.
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS calendar_total_events_max;
ALTER TABLE campaigns ADD CONSTRAINT calendar_total_events_max
  CHECK (
    calendar IS NULL
    OR calendar_total_event_count(calendar) <= 2000
  );

-- ============================================================================
-- Campaign Access Helpers
-- ============================================================================

CREATE OR REPLACE FUNCTION user_can_access_campaign(campaign_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.campaigns c
    WHERE c.id = campaign_uuid
    AND c.deleted_at IS NULL
    AND (
      c.gm_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM jsonb_array_elements(c.players) AS p
        WHERE (p->>'id')::uuid = auth.uid()
      )
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION get_campaign_id_from_npc(npc_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_npcs WHERE id = npc_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION get_campaign_id_from_location(location_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_locations WHERE id = location_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION get_campaign_id_from_quest(quest_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_quests WHERE id = quest_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION get_campaign_id_from_session(session_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_sessions WHERE id = session_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION get_campaign_id_from_organization(org_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_organizations WHERE id = org_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- Campaign Invite Functions
-- ============================================================================

CREATE OR REPLACE FUNCTION campaign_invite_preview(invite_code TEXT)
RETURNS TABLE (
  id UUID,
  name TEXT,
  status TEXT,
  gm_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  RETURN QUERY
  SELECT campaigns.id, campaigns.name, campaigns.status, campaigns.gm_id
  FROM campaigns
  WHERE campaigns.invite_code = campaign_invite_preview.invite_code
    AND campaigns.deleted_at IS NULL
  LIMIT 1;
END;
$$;

CREATE OR REPLACE FUNCTION join_campaign_by_invite(
  invite_code TEXT,
  player_name TEXT,
  character_id UUID,
  character_name TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  campaign_record RECORD;
  existing_entry JSONB;
  updated_players JSONB;
  joined_at TEXT;
  role_value TEXT;
  name_value TEXT;
  character_name_value TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT id, players
    INTO campaign_record
  FROM campaigns
  WHERE campaigns.invite_code = join_campaign_by_invite.invite_code
    AND campaigns.deleted_at IS NULL
  LIMIT 1;

  IF campaign_record.id IS NULL THEN
    RAISE EXCEPTION 'invalid_invite';
  END IF;

  SELECT elem
    INTO existing_entry
  FROM jsonb_array_elements(COALESCE(campaign_record.players, '[]'::jsonb)) elem
  WHERE elem->>'id' = auth.uid()::text
  LIMIT 1;

  joined_at := COALESCE(existing_entry->>'joinedAt', NOW()::text);
  role_value := COALESCE(existing_entry->>'role', 'player');
  name_value := COALESCE(NULLIF(player_name, ''), existing_entry->>'name', 'Player');
  character_name_value := NULLIF(character_name, '');

  SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
    INTO updated_players
  FROM jsonb_array_elements(COALESCE(campaign_record.players, '[]'::jsonb)) elem
  WHERE elem->>'id' <> auth.uid()::text;

  updated_players := updated_players || jsonb_build_array(
    jsonb_build_object(
      'id', auth.uid()::text,
      'name', name_value,
      'characterId', CASE WHEN character_id IS NULL THEN NULL ELSE character_id::text END,
      'characterName', character_name_value,
      'joinedAt', joined_at,
      'role', role_value
    )
  );

  UPDATE campaigns
  SET players = updated_players
  WHERE id = campaign_record.id;

  RETURN campaign_record.id;
END;
$$;

-- ============================================================================
-- Homebrew Content Helper Functions
-- ============================================================================

-- View check: public, owner, collaborators, or campaign GM for linked
-- private/draft content (final three-state visibility model).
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

-- Ownership helper (breaks RLS recursion between homebrew_content and
-- homebrew_collaborators).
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

-- ============================================================================
-- Homebrew Content Functions
-- ============================================================================

-- Soft delete (SECURITY DEFINER bypasses RLS)
CREATE OR REPLACE FUNCTION soft_delete_homebrew(target_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  UPDATE homebrew_content
  SET deleted_at = NOW()
  WHERE id = target_id
    AND owner_id = auth.uid()
    AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found_or_not_owner';
  END IF;

  RETURN TRUE;
END;
$$;

-- Fork homebrew content. Forking a fork redirects to the original when it is
-- still available; when the original is gone, lineage is preserved via
-- forked_from / forked_from_name. Copies land as drafts. fork_count and
-- forked_from_name are maintained by triggers.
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

-- Increment view count
CREATE OR REPLACE FUNCTION increment_homebrew_view(homebrew_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE homebrew_content
  SET view_count = view_count + 1
  WHERE id = homebrew_id
    AND visibility = 'public'
    AND deleted_at IS NULL;
END;
$$;

-- ============================================================================
-- Campaign Linking Functions
-- ============================================================================

CREATE OR REPLACE FUNCTION link_homebrew_to_campaign(
  homebrew_id UUID,
  campaign_id UUID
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

  IF NOT EXISTS (
    SELECT 1 FROM homebrew_content
    WHERE id = homebrew_id
      AND owner_id = auth.uid()
      AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'homebrew_not_found_or_not_owner';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM campaigns
    WHERE id = campaign_id
      AND gm_id = auth.uid()
      AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'campaign_not_found_or_not_gm';
  END IF;

  UPDATE homebrew_content
  SET campaign_links = array_append(
    array_remove(campaign_links, campaign_id),
    campaign_id
  )
  WHERE id = homebrew_id;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION unlink_homebrew_from_campaign(
  homebrew_id UUID,
  campaign_id UUID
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

  IF NOT EXISTS (
    SELECT 1 FROM homebrew_content
    WHERE id = homebrew_id
      AND deleted_at IS NULL
      AND (
        owner_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM campaigns
          WHERE id = campaign_id
            AND gm_id = auth.uid()
            AND deleted_at IS NULL
        )
      )
  ) THEN
    RAISE EXCEPTION 'not_authorized';
  END IF;

  UPDATE homebrew_content
  SET campaign_links = array_remove(campaign_links, campaign_id)
  WHERE id = homebrew_id;

  RETURN TRUE;
END;
$$;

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

-- ============================================================================
-- Homebrew Counter Trigger Functions
-- ============================================================================

CREATE OR REPLACE FUNCTION update_homebrew_star_count_from_stars()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.homebrew_content
    SET star_count = star_count + 1
    WHERE id = NEW.homebrew_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.homebrew_content
    SET star_count = GREATEST(star_count - 1, 0)
    WHERE id = OLD.homebrew_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION update_homebrew_star_count_from_collections()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.homebrew_content
    SET star_count = star_count + 1
    WHERE id = NEW.homebrew_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.homebrew_content
    SET star_count = GREATEST(star_count - 1, 0)
    WHERE id = OLD.homebrew_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION update_homebrew_comment_count()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.homebrew_content
    SET comment_count = comment_count + 1
    WHERE id = NEW.homebrew_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.homebrew_content
    SET comment_count = GREATEST(comment_count - 1, 0)
    WHERE id = OLD.homebrew_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- ============================================================================
-- Homebrew Fork Attribution / Count / Ownership Trigger Functions
-- ============================================================================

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

-- ============================================================================
-- Homebrew Character Link Functions
-- ============================================================================

CREATE OR REPLACE FUNCTION link_homebrew_to_character(
  homebrew_id UUID,
  character_id UUID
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

  IF NOT EXISTS (
    SELECT 1 FROM characters
    WHERE characters.id = character_id
      AND characters.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'not_owner';
  END IF;

  IF NOT can_view_homebrew_content(homebrew_id) THEN
    RAISE EXCEPTION 'not_authorized';
  END IF;

  INSERT INTO homebrew_character_links (homebrew_id, character_id, added_by)
  VALUES (homebrew_id, character_id, auth.uid())
  ON CONFLICT DO NOTHING;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION unlink_homebrew_from_character(
  homebrew_id UUID,
  character_id UUID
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

  DELETE FROM homebrew_character_links
  WHERE homebrew_character_links.homebrew_id = homebrew_id
    AND homebrew_character_links.character_id = character_id
    AND EXISTS (
      SELECT 1 FROM characters
      WHERE characters.id = character_id
        AND characters.user_id = auth.uid()
    );

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION get_character_homebrew(p_character_id UUID)
RETURNS SETOF homebrew_content
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT hc.*
  FROM homebrew_content hc
  JOIN homebrew_character_links hcl
    ON hcl.homebrew_id = hc.id
  WHERE hcl.character_id = p_character_id
    AND hc.deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM characters
      WHERE characters.id = p_character_id
        AND characters.user_id = auth.uid()
    );
$$;

-- ============================================================================
-- Homebrew Sharing RPCs
-- ============================================================================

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

-- ============================================================================
-- Homebrew Revision Recording Trigger Function
-- ============================================================================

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
          'Visibility changed from ' || COALESCE(OLD.visibility::text, 'unknown') || ' to ' || COALESCE(NEW.visibility::text, 'unknown')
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

-- ============================================================================
-- Session Scheduling RPCs
-- ============================================================================

-- Allows any authenticated user with a valid share_code to submit their votes.
-- No campaign membership check — anyone with the link can vote.
CREATE OR REPLACE FUNCTION submit_scheduling_vote(
  p_share_code  text,
  p_player_name text,
  p_votes       jsonb   -- [{ "slotId": "...", "value": "available"|"maybe"|"unavailable" }]
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id    uuid := auth.uid();
  v_poll_id    uuid;
  v_status     text;
  v_slots      jsonb;
  v_vote       jsonb;
  v_slot_id    text;
  v_value      text;
  v_slot_idx   int;
  v_found      boolean;
  v_now        text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Load the poll by share code
  SELECT id, status, slots
    INTO v_poll_id, v_status, v_slots
    FROM scheduling_polls
   WHERE share_code = p_share_code;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Poll not found';
  END IF;

  IF v_status <> 'open' THEN
    RAISE EXCEPTION 'Poll is not open for voting';
  END IF;

  -- Process each vote
  FOR v_vote IN SELECT * FROM jsonb_array_elements(p_votes)
  LOOP
    v_slot_id := v_vote ->> 'slotId';
    v_value   := v_vote ->> 'value';

    IF v_value NOT IN ('available', 'maybe', 'unavailable') THEN
      RAISE EXCEPTION 'Invalid vote value: %', v_value;
    END IF;

    -- Find the slot index
    v_slot_idx := NULL;
    FOR i IN 0..jsonb_array_length(v_slots) - 1 LOOP
      IF (v_slots -> i) ->> 'id' = v_slot_id THEN
        v_slot_idx := i;
        EXIT;
      END IF;
    END LOOP;

    IF v_slot_idx IS NULL THEN
      RAISE EXCEPTION 'Slot not found: %', v_slot_id;
    END IF;

    -- Upsert the vote in the slot's votes array
    v_found := false;
    FOR j IN 0..jsonb_array_length(v_slots -> v_slot_idx -> 'votes') - 1 LOOP
      IF (v_slots -> v_slot_idx -> 'votes' -> j) ->> 'playerId' = v_user_id::text THEN
        -- Update existing vote
        v_slots := jsonb_set(
          v_slots,
          ARRAY[v_slot_idx::text, 'votes', j::text],
          jsonb_build_object(
            'playerId', v_user_id::text,
            'playerName', p_player_name,
            'value', v_value,
            'updatedAt', v_now
          )
        );
        v_found := true;
        EXIT;
      END IF;
    END LOOP;

    IF NOT v_found THEN
      -- Append new vote
      v_slots := jsonb_set(
        v_slots,
        ARRAY[v_slot_idx::text, 'votes'],
        (v_slots -> v_slot_idx -> 'votes') || jsonb_build_array(
          jsonb_build_object(
            'playerId', v_user_id::text,
            'playerName', p_player_name,
            'value', v_value,
            'updatedAt', v_now
          )
        )
      );
    END IF;
  END LOOP;

  -- Write back
  UPDATE scheduling_polls
     SET slots = v_slots,
         updated_at = now()
   WHERE id = v_poll_id;
END;
$$;

-- Public read by share code for the voting page (table RLS is GM-only).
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

-- ============================================================================
-- Group Check Completion Function
-- ============================================================================

-- Auto-complete a group check when all campaign members (GM + players) have
-- rolled. Membership derives from the campaigns row (gm_id + players JSONB);
-- the original migration referenced a campaign_members table that does not
-- exist in this schema.
CREATE OR REPLACE FUNCTION check_group_check_completion()
RETURNS TRIGGER AS $$
DECLARE
  member_count integer;
  roll_count integer;
  success_count integer;
BEGIN
  -- Count campaign members: GM + players array
  SELECT 1 + COALESCE(jsonb_array_length(c.players), 0)
  INTO member_count
  FROM campaigns c
  WHERE c.id = (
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- Triggers
-- ============================================================================

-- characters
DROP TRIGGER IF EXISTS update_characters_updated_at ON characters;
CREATE TRIGGER update_characters_updated_at
  BEFORE UPDATE ON characters
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS characters_bump_client_revision ON characters;
CREATE TRIGGER characters_bump_client_revision
  BEFORE UPDATE ON characters
  FOR EACH ROW
  EXECUTE FUNCTION bump_character_client_revision();

-- campaigns
DROP TRIGGER IF EXISTS update_campaigns_updated_at ON campaigns;
CREATE TRIGGER update_campaigns_updated_at
  BEFORE UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- homebrew_content
DROP TRIGGER IF EXISTS update_homebrew_content_updated_at ON homebrew_content;
CREATE TRIGGER update_homebrew_content_updated_at
  BEFORE UPDATE ON homebrew_content
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS homebrew_fork_attribution ON homebrew_content;
CREATE TRIGGER homebrew_fork_attribution
  BEFORE INSERT ON homebrew_content
  FOR EACH ROW EXECUTE FUNCTION homebrew_fork_attribution();

DROP TRIGGER IF EXISTS homebrew_fork_count_on_insert ON homebrew_content;
CREATE TRIGGER homebrew_fork_count_on_insert
  AFTER INSERT ON homebrew_content
  FOR EACH ROW EXECUTE FUNCTION homebrew_fork_count_on_insert();

DROP TRIGGER IF EXISTS homebrew_protect_owner ON homebrew_content;
CREATE TRIGGER homebrew_protect_owner
  BEFORE UPDATE ON homebrew_content
  FOR EACH ROW EXECUTE FUNCTION homebrew_protect_owner();

DROP TRIGGER IF EXISTS homebrew_record_revision ON homebrew_content;
CREATE TRIGGER homebrew_record_revision
  AFTER UPDATE ON homebrew_content
  FOR EACH ROW
  EXECUTE FUNCTION homebrew_record_revision();

-- homebrew_stars
DROP TRIGGER IF EXISTS homebrew_stars_count_trigger ON homebrew_stars;
CREATE TRIGGER homebrew_stars_count_trigger
  AFTER INSERT OR DELETE ON homebrew_stars
  FOR EACH ROW
  EXECUTE FUNCTION update_homebrew_star_count_from_stars();

-- homebrew_collections
DROP TRIGGER IF EXISTS update_homebrew_collections_updated_at ON homebrew_collections;
CREATE TRIGGER update_homebrew_collections_updated_at
  BEFORE UPDATE ON homebrew_collections
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- homebrew_collection_items
DROP TRIGGER IF EXISTS homebrew_collection_items_count_trigger ON homebrew_collection_items;
CREATE TRIGGER homebrew_collection_items_count_trigger
  AFTER INSERT OR DELETE ON homebrew_collection_items
  FOR EACH ROW
  EXECUTE FUNCTION update_homebrew_star_count_from_collections();

-- homebrew_comments
DROP TRIGGER IF EXISTS update_homebrew_comments_updated_at ON homebrew_comments;
CREATE TRIGGER update_homebrew_comments_updated_at
  BEFORE UPDATE ON homebrew_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS homebrew_comments_count_trigger ON homebrew_comments;
CREATE TRIGGER homebrew_comments_count_trigger
  AFTER INSERT OR DELETE ON homebrew_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_homebrew_comment_count();

-- standalone_battles
DROP TRIGGER IF EXISTS update_standalone_battles_updated_at ON standalone_battles;
CREATE TRIGGER update_standalone_battles_updated_at
  BEFORE UPDATE ON standalone_battles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- campaign entity tables
DROP TRIGGER IF EXISTS update_campaign_organizations_updated_at ON campaign_organizations;
CREATE TRIGGER update_campaign_organizations_updated_at
  BEFORE UPDATE ON campaign_organizations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_npcs_updated_at ON campaign_npcs;
CREATE TRIGGER update_campaign_npcs_updated_at
  BEFORE UPDATE ON campaign_npcs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_locations_updated_at ON campaign_locations;
CREATE TRIGGER update_campaign_locations_updated_at
  BEFORE UPDATE ON campaign_locations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_quests_updated_at ON campaign_quests;
CREATE TRIGGER update_campaign_quests_updated_at
  BEFORE UPDATE ON campaign_quests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_sessions_updated_at ON campaign_sessions;
CREATE TRIGGER update_campaign_sessions_updated_at
  BEFORE UPDATE ON campaign_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_session_npcs_updated_at ON campaign_session_npcs;
CREATE TRIGGER update_campaign_session_npcs_updated_at
  BEFORE UPDATE ON campaign_session_npcs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_quest_npcs_updated_at ON campaign_quest_npcs;
CREATE TRIGGER update_campaign_quest_npcs_updated_at
  BEFORE UPDATE ON campaign_quest_npcs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_quest_characters_updated_at ON campaign_quest_characters;
CREATE TRIGGER update_campaign_quest_characters_updated_at
  BEFORE UPDATE ON campaign_quest_characters
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- scheduling_polls / soundboard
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

-- group checks
DROP TRIGGER IF EXISTS on_group_check_roll ON group_check_rolls;
CREATE TRIGGER on_group_check_roll
  AFTER INSERT ON group_check_rolls
  FOR EACH ROW EXECUTE FUNCTION check_group_check_completion();

-- ============================================================================
-- Enable Realtime
-- ============================================================================

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE characters;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'characters table already in supabase_realtime publication';
END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE campaigns;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'campaigns table already in supabase_realtime publication';
END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE group_checks;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'group_checks table already in supabase_realtime publication';
END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE group_check_rolls;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'group_check_rolls table already in supabase_realtime publication';
END $$;

-- Set REPLICA IDENTITY to FULL for complete row data in realtime payloads
ALTER TABLE characters REPLICA IDENTITY FULL;
ALTER TABLE campaigns REPLICA IDENTITY FULL;

-- ============================================================================
-- Functions and triggers complete. Run 003_policies.sql next.
-- ============================================================================
