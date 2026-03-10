-- ============================================================================
-- 014: Security Fixes
-- Resolves Supabase Security Advisor warnings:
--   1. View campaign_full_data uses SECURITY DEFINER (default) → set SECURITY INVOKER
--   2. Functions missing SET search_path → add SET search_path = public
--   3. characters_broadcast_trigger missing search_path (created outside migrations)
-- ============================================================================

-- ============================================================================
-- 1. Fix view: campaign_full_data — use security_invoker = true
--    This ensures RLS policies are evaluated as the querying user, not the view owner.
-- ============================================================================

CREATE OR REPLACE VIEW campaign_full_data
WITH (security_invoker = true) AS
SELECT
  c.id as campaign_id,
  c.name as campaign_name,
  c.gm_id,
  c.status,
  (SELECT COUNT(*) FROM campaign_organizations o WHERE o.campaign_id = c.id) as organization_count,
  (SELECT COUNT(*) FROM campaign_npcs n WHERE n.campaign_id = c.id) as npc_count,
  (SELECT COUNT(*) FROM campaign_locations l WHERE l.campaign_id = c.id) as location_count,
  (SELECT COUNT(*) FROM campaign_quests q WHERE q.campaign_id = c.id) as quest_count,
  (SELECT COUNT(*) FROM campaign_sessions s WHERE s.campaign_id = c.id) as session_count
FROM campaigns c
WHERE c.deleted_at IS NULL;

-- ============================================================================
-- 2. Fix functions: add SET search_path = public
-- ============================================================================

-- 2a. user_can_access_campaign (plpgsql, SECURITY DEFINER)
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

-- 2b. get_campaign_id_from_npc (SQL, SECURITY DEFINER)
CREATE OR REPLACE FUNCTION get_campaign_id_from_npc(npc_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_npcs WHERE id = npc_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- 2c. get_campaign_id_from_location (SQL, SECURITY DEFINER)
CREATE OR REPLACE FUNCTION get_campaign_id_from_location(location_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_locations WHERE id = location_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- 2d. get_campaign_id_from_quest (SQL, SECURITY DEFINER)
CREATE OR REPLACE FUNCTION get_campaign_id_from_quest(quest_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_quests WHERE id = quest_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- 2e. get_campaign_id_from_session (SQL, SECURITY DEFINER)
CREATE OR REPLACE FUNCTION get_campaign_id_from_session(session_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_sessions WHERE id = session_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- 2f. get_campaign_id_from_organization (SQL, SECURITY DEFINER)
CREATE OR REPLACE FUNCTION get_campaign_id_from_organization(org_uuid UUID)
RETURNS UUID AS $$
  SELECT campaign_id FROM public.campaign_organizations WHERE id = org_uuid;
$$ LANGUAGE SQL SECURITY DEFINER SET search_path = public;

-- 2g. calendar_total_event_count (SQL, IMMUTABLE STRICT)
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

-- 2h. update_homebrew_star_count_from_stars (plpgsql trigger)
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

-- 2i. update_homebrew_star_count_from_collections (plpgsql trigger)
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

-- 2j. update_homebrew_comment_count (plpgsql trigger)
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

-- 2k. update_updated_at_column (plpgsql trigger)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- 2l. characters_broadcast_trigger (created outside migrations — fix search_path)
--     Only alter if the function exists; DO block handles gracefully.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'characters_broadcast_trigger'
  ) THEN
    ALTER FUNCTION public.characters_broadcast_trigger() SET search_path = public;
  END IF;
END;
$$;
