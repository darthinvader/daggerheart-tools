-- ============================================================================
-- POLICIES - Row Level Security, final policies, grants, storage bucket
-- ============================================================================
-- Consolidated from migrations 001-026. Every policy is drop-then-create so
-- this file can be re-run safely. Requires 001_schema.sql + 002_functions.sql.
-- ============================================================================

-- ============================================================================
-- Enable Row Level Security
-- ============================================================================

ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_stars ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_character_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE homebrew_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE standalone_battles ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_npcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_npc_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_npc_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_npc_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_organization_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_organization_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_organization_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_location_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_session_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_session_npcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_session_npc_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_session_npc_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_session_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_session_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quest_npcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quest_npc_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quest_npc_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quest_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quest_character_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_quest_character_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE soundboard_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE soundboard_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_check_rolls ENABLE ROW LEVEL SECURITY;
ALTER TABLE rules_reading_progress ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Characters Policies
-- ============================================================================

DROP POLICY IF EXISTS "Characters: owner can select" ON characters;
DROP POLICY IF EXISTS "Characters: owner can insert" ON characters;
DROP POLICY IF EXISTS "Characters: owner can update" ON characters;
DROP POLICY IF EXISTS "Characters: owner can delete" ON characters;
DROP POLICY IF EXISTS "Characters: gm can view campaign characters" ON characters;

CREATE POLICY "Characters: owner can select" ON characters
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Characters: owner can insert" ON characters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Characters: owner can update" ON characters
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Characters: owner can delete" ON characters
  FOR DELETE USING (auth.uid() = user_id);

-- GM can view characters in their campaigns (for battle tracker)
CREATE POLICY "Characters: gm can view campaign characters" ON characters
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM campaigns
      WHERE campaigns.gm_id = auth.uid()
        AND campaigns.deleted_at IS NULL
        AND (
          campaigns.players @> jsonb_build_array(
            jsonb_build_object('characterId', characters.id::text)
          )
          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements(campaigns.players) AS player
            WHERE player->>'characterId' = characters.id::text
          )
        )
    )
  );

-- ============================================================================
-- Campaigns Policies
-- ============================================================================

DROP POLICY IF EXISTS "Campaigns: owner can select" ON campaigns;
DROP POLICY IF EXISTS "Campaigns: owner can insert" ON campaigns;
DROP POLICY IF EXISTS "Campaigns: owner can update" ON campaigns;
DROP POLICY IF EXISTS "Campaigns: owner can delete" ON campaigns;

CREATE POLICY "Campaigns: owner can select" ON campaigns
  FOR SELECT USING (auth.uid() = gm_id);

CREATE POLICY "Campaigns: owner can insert" ON campaigns
  FOR INSERT WITH CHECK (auth.uid() = gm_id);

CREATE POLICY "Campaigns: owner can update" ON campaigns
  FOR UPDATE USING (auth.uid() = gm_id);

CREATE POLICY "Campaigns: owner can delete" ON campaigns
  FOR DELETE USING (auth.uid() = gm_id);

-- ============================================================================
-- Homebrew Content Policies (final three-state visibility model)
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew: owner can select own content" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: public content is viewable by all" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: campaign members can view linked content" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: campaign GMs can view linked private/draft content" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: owner can insert" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: owner can update" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: owner can delete" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: owner can select deleted content" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: collaborators can view shared content" ON homebrew_content;
DROP POLICY IF EXISTS "Homebrew: editors can update shared content" ON homebrew_content;

CREATE POLICY "Homebrew: owner can select own content" ON homebrew_content
  FOR SELECT USING (
    auth.uid() = owner_id
    AND deleted_at IS NULL
  );

CREATE POLICY "Homebrew: public content is viewable by all" ON homebrew_content
  FOR SELECT USING (
    visibility = 'public'
    AND deleted_at IS NULL
  );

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

CREATE POLICY "Homebrew: owner can insert" ON homebrew_content
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- UPDATE policy (allows soft-delete by not checking deleted_at in WITH CHECK)
CREATE POLICY "Homebrew: owner can update" ON homebrew_content
  FOR UPDATE
  USING (auth.uid() = owner_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = owner_id);

-- DELETE policy (hard delete)
CREATE POLICY "Homebrew: owner can delete" ON homebrew_content
  FOR DELETE USING (auth.uid() = owner_id);

-- Allow owners to view their own deleted content (for recycle bin)
CREATE POLICY "Homebrew: owner can select deleted content" ON homebrew_content
  FOR SELECT USING (
    auth.uid() = owner_id
    AND deleted_at IS NOT NULL
  );

-- Collaborators can view the shared content even when it is private/draft.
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

-- ============================================================================
-- Homebrew Collaborators Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew collaborators: visible to owner and members" ON homebrew_collaborators;
DROP POLICY IF EXISTS "Homebrew collaborators: owner inserts" ON homebrew_collaborators;
DROP POLICY IF EXISTS "Homebrew collaborators: owner updates role" ON homebrew_collaborators;
DROP POLICY IF EXISTS "Homebrew collaborators: owner or self removes" ON homebrew_collaborators;

-- Members see their own row; the owner (and inviter) sees every row.
CREATE POLICY "Homebrew collaborators: visible to owner and members"
  ON homebrew_collaborators
  FOR SELECT USING (
    user_id = auth.uid()
    OR invited_by = auth.uid()
    OR is_homebrew_owner(homebrew_id)
  );

-- Only the content owner manages collaborators (the sharing RPCs enforce the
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

-- ============================================================================
-- Homebrew Revisions Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew revisions: owner can select" ON homebrew_revisions;
DROP POLICY IF EXISTS "Homebrew revisions: collaborators can select" ON homebrew_revisions;
DROP POLICY IF EXISTS "Homebrew revisions: public content history is readable" ON homebrew_revisions;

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

-- ============================================================================
-- Homebrew Stars Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew stars: viewable by viewers" ON homebrew_stars;
DROP POLICY IF EXISTS "Homebrew stars: insert by owner" ON homebrew_stars;
DROP POLICY IF EXISTS "Homebrew stars: delete by owner" ON homebrew_stars;

CREATE POLICY "Homebrew stars: viewable by viewers" ON homebrew_stars
  FOR SELECT USING (can_view_homebrew_content(homebrew_id));

CREATE POLICY "Homebrew stars: insert by owner" ON homebrew_stars
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND can_view_homebrew_content(homebrew_id)
  );

CREATE POLICY "Homebrew stars: delete by owner" ON homebrew_stars
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- Homebrew Collections Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew collections: owner can select" ON homebrew_collections;
DROP POLICY IF EXISTS "Homebrew collections: owner can insert" ON homebrew_collections;
DROP POLICY IF EXISTS "Homebrew collections: owner can update" ON homebrew_collections;
DROP POLICY IF EXISTS "Homebrew collections: owner can delete" ON homebrew_collections;

CREATE POLICY "Homebrew collections: owner can select" ON homebrew_collections
  FOR SELECT USING (auth.uid() = owner_id AND deleted_at IS NULL);

CREATE POLICY "Homebrew collections: owner can insert" ON homebrew_collections
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Homebrew collections: owner can update" ON homebrew_collections
  FOR UPDATE USING (auth.uid() = owner_id AND deleted_at IS NULL);

CREATE POLICY "Homebrew collections: owner can delete" ON homebrew_collections
  FOR DELETE USING (auth.uid() = owner_id AND deleted_at IS NULL);

-- ============================================================================
-- Homebrew Collection Items Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew collection items: owner can select" ON homebrew_collection_items;
DROP POLICY IF EXISTS "Homebrew collection items: owner can insert" ON homebrew_collection_items;
DROP POLICY IF EXISTS "Homebrew collection items: owner can delete" ON homebrew_collection_items;

CREATE POLICY "Homebrew collection items: owner can select" ON homebrew_collection_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM homebrew_collections
      WHERE homebrew_collections.id = homebrew_collection_items.collection_id
        AND homebrew_collections.owner_id = auth.uid()
        AND homebrew_collections.deleted_at IS NULL
    )
  );

CREATE POLICY "Homebrew collection items: owner can insert" ON homebrew_collection_items
  FOR INSERT WITH CHECK (
    auth.uid() = added_by
    AND can_view_homebrew_content(homebrew_id)
    AND EXISTS (
      SELECT 1 FROM homebrew_collections
      WHERE homebrew_collections.id = homebrew_collection_items.collection_id
        AND homebrew_collections.owner_id = auth.uid()
        AND homebrew_collections.deleted_at IS NULL
    )
  );

CREATE POLICY "Homebrew collection items: owner can delete" ON homebrew_collection_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM homebrew_collections
      WHERE homebrew_collections.id = homebrew_collection_items.collection_id
        AND homebrew_collections.owner_id = auth.uid()
        AND homebrew_collections.deleted_at IS NULL
    )
  );

-- ============================================================================
-- Homebrew Comments Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew comments: viewable by viewers" ON homebrew_comments;
DROP POLICY IF EXISTS "Homebrew comments: insert by author" ON homebrew_comments;
DROP POLICY IF EXISTS "Homebrew comments: update by author" ON homebrew_comments;
DROP POLICY IF EXISTS "Homebrew comments: delete by author" ON homebrew_comments;

CREATE POLICY "Homebrew comments: viewable by viewers" ON homebrew_comments
  FOR SELECT USING (
    deleted_at IS NULL
    AND can_view_homebrew_content(homebrew_id)
  );

CREATE POLICY "Homebrew comments: insert by author" ON homebrew_comments
  FOR INSERT WITH CHECK (
    auth.uid() = author_id
    AND can_view_homebrew_content(homebrew_id)
  );

CREATE POLICY "Homebrew comments: update by author" ON homebrew_comments
  FOR UPDATE USING (auth.uid() = author_id AND deleted_at IS NULL);

CREATE POLICY "Homebrew comments: delete by author" ON homebrew_comments
  FOR DELETE USING (auth.uid() = author_id AND deleted_at IS NULL);

-- ============================================================================
-- Homebrew Character Links Policies
-- ============================================================================

DROP POLICY IF EXISTS "Homebrew character links: owner can select" ON homebrew_character_links;
DROP POLICY IF EXISTS "Homebrew character links: owner can insert" ON homebrew_character_links;
DROP POLICY IF EXISTS "Homebrew character links: owner can delete" ON homebrew_character_links;

CREATE POLICY "Homebrew character links: owner can select" ON homebrew_character_links
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM characters
      WHERE characters.id = homebrew_character_links.character_id
        AND characters.user_id = auth.uid()
    )
  );

CREATE POLICY "Homebrew character links: owner can insert" ON homebrew_character_links
  FOR INSERT WITH CHECK (
    auth.uid() = added_by
    AND EXISTS (
      SELECT 1 FROM characters
      WHERE characters.id = homebrew_character_links.character_id
        AND characters.user_id = auth.uid()
    )
    AND can_view_homebrew_content(homebrew_id)
  );

CREATE POLICY "Homebrew character links: owner can delete" ON homebrew_character_links
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM characters
      WHERE characters.id = homebrew_character_links.character_id
        AND characters.user_id = auth.uid()
    )
  );

-- ============================================================================
-- Standalone Battles Policies
-- ============================================================================

DROP POLICY IF EXISTS "Standalone battles: owner can select" ON standalone_battles;
DROP POLICY IF EXISTS "Standalone battles: owner can insert" ON standalone_battles;
DROP POLICY IF EXISTS "Standalone battles: owner can update" ON standalone_battles;
DROP POLICY IF EXISTS "Standalone battles: owner can delete" ON standalone_battles;

CREATE POLICY "Standalone battles: owner can select" ON standalone_battles
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Standalone battles: owner can insert" ON standalone_battles
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Standalone battles: owner can update" ON standalone_battles
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Standalone battles: owner can delete" ON standalone_battles
  FOR DELETE USING (auth.uid() = owner_id);

-- ============================================================================
-- Campaign Entity Policies
-- ============================================================================

-- campaign_organizations
DROP POLICY IF EXISTS "Users can view organizations in their campaigns" ON campaign_organizations;
CREATE POLICY "Users can view organizations in their campaigns"
  ON campaign_organizations FOR SELECT
  USING (user_can_access_campaign(campaign_id));

DROP POLICY IF EXISTS "GM can insert organizations" ON campaign_organizations;
CREATE POLICY "GM can insert organizations"
  ON campaign_organizations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can update organizations" ON campaign_organizations;
CREATE POLICY "GM can update organizations"
  ON campaign_organizations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can delete organizations" ON campaign_organizations;
CREATE POLICY "GM can delete organizations"
  ON campaign_organizations FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_npcs
DROP POLICY IF EXISTS "Users can view npcs in their campaigns" ON campaign_npcs;
CREATE POLICY "Users can view npcs in their campaigns"
  ON campaign_npcs FOR SELECT
  USING (user_can_access_campaign(campaign_id));

DROP POLICY IF EXISTS "GM can insert npcs" ON campaign_npcs;
CREATE POLICY "GM can insert npcs"
  ON campaign_npcs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can update npcs" ON campaign_npcs;
CREATE POLICY "GM can update npcs"
  ON campaign_npcs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can delete npcs" ON campaign_npcs;
CREATE POLICY "GM can delete npcs"
  ON campaign_npcs FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_locations
DROP POLICY IF EXISTS "Users can view locations in their campaigns" ON campaign_locations;
CREATE POLICY "Users can view locations in their campaigns"
  ON campaign_locations FOR SELECT
  USING (user_can_access_campaign(campaign_id));

DROP POLICY IF EXISTS "GM can insert locations" ON campaign_locations;
CREATE POLICY "GM can insert locations"
  ON campaign_locations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can update locations" ON campaign_locations;
CREATE POLICY "GM can update locations"
  ON campaign_locations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can delete locations" ON campaign_locations;
CREATE POLICY "GM can delete locations"
  ON campaign_locations FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quests
DROP POLICY IF EXISTS "Users can view quests in their campaigns" ON campaign_quests;
CREATE POLICY "Users can view quests in their campaigns"
  ON campaign_quests FOR SELECT
  USING (user_can_access_campaign(campaign_id));

DROP POLICY IF EXISTS "GM can insert quests" ON campaign_quests;
CREATE POLICY "GM can insert quests"
  ON campaign_quests FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can update quests" ON campaign_quests;
CREATE POLICY "GM can update quests"
  ON campaign_quests FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can delete quests" ON campaign_quests;
CREATE POLICY "GM can delete quests"
  ON campaign_quests FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_sessions
DROP POLICY IF EXISTS "Users can view sessions in their campaigns" ON campaign_sessions;
CREATE POLICY "Users can view sessions in their campaigns"
  ON campaign_sessions FOR SELECT
  USING (user_can_access_campaign(campaign_id));

DROP POLICY IF EXISTS "GM can insert sessions" ON campaign_sessions;
CREATE POLICY "GM can insert sessions"
  ON campaign_sessions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can update sessions" ON campaign_sessions;
CREATE POLICY "GM can update sessions"
  ON campaign_sessions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "GM can delete sessions" ON campaign_sessions;
CREATE POLICY "GM can delete sessions"
  ON campaign_sessions FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = campaign_id AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- ============================================================================
-- Campaign Junction Table Policies (inherit access from parent entities)
-- ============================================================================

-- campaign_npc_organizations
DROP POLICY IF EXISTS "Users can view npc_organizations" ON campaign_npc_organizations;
CREATE POLICY "Users can view npc_organizations"
  ON campaign_npc_organizations FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_npc(npc_id)));

DROP POLICY IF EXISTS "GM can manage npc_organizations" ON campaign_npc_organizations;
CREATE POLICY "GM can manage npc_organizations"
  ON campaign_npc_organizations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_npc(npc_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_npc_relationships
DROP POLICY IF EXISTS "Users can view npc_relationships" ON campaign_npc_relationships;
CREATE POLICY "Users can view npc_relationships"
  ON campaign_npc_relationships FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_npc(npc_id)));

DROP POLICY IF EXISTS "GM can manage npc_relationships" ON campaign_npc_relationships;
CREATE POLICY "GM can manage npc_relationships"
  ON campaign_npc_relationships FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_npc(npc_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_npc_locations
DROP POLICY IF EXISTS "Users can view npc_locations" ON campaign_npc_locations;
CREATE POLICY "Users can view npc_locations"
  ON campaign_npc_locations FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_npc(npc_id)));

DROP POLICY IF EXISTS "GM can manage npc_locations" ON campaign_npc_locations;
CREATE POLICY "GM can manage npc_locations"
  ON campaign_npc_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_npc(npc_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_organization_relationships
DROP POLICY IF EXISTS "Users can view org_relationships" ON campaign_organization_relationships;
CREATE POLICY "Users can view org_relationships"
  ON campaign_organization_relationships FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_organization(organization_id)));

DROP POLICY IF EXISTS "GM can manage org_relationships" ON campaign_organization_relationships;
CREATE POLICY "GM can manage org_relationships"
  ON campaign_organization_relationships FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_organization(organization_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_organization_locations
DROP POLICY IF EXISTS "Users can view org_locations" ON campaign_organization_locations;
CREATE POLICY "Users can view org_locations"
  ON campaign_organization_locations FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_organization(organization_id)));

DROP POLICY IF EXISTS "GM can manage org_locations" ON campaign_organization_locations;
CREATE POLICY "GM can manage org_locations"
  ON campaign_organization_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_organization(organization_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_organization_quests
DROP POLICY IF EXISTS "Users can view org_quests" ON campaign_organization_quests;
CREATE POLICY "Users can view org_quests"
  ON campaign_organization_quests FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_organization(organization_id)));

DROP POLICY IF EXISTS "GM can manage org_quests" ON campaign_organization_quests;
CREATE POLICY "GM can manage org_quests"
  ON campaign_organization_quests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_organization(organization_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_location_quests
DROP POLICY IF EXISTS "Users can view location_quests" ON campaign_location_quests;
CREATE POLICY "Users can view location_quests"
  ON campaign_location_quests FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_location(location_id)));

DROP POLICY IF EXISTS "GM can manage location_quests" ON campaign_location_quests;
CREATE POLICY "GM can manage location_quests"
  ON campaign_location_quests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_location(location_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_session_locations
DROP POLICY IF EXISTS "Users can view session_locations" ON campaign_session_locations;
CREATE POLICY "Users can view session_locations"
  ON campaign_session_locations FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_session(session_id)));

DROP POLICY IF EXISTS "GM can manage session_locations" ON campaign_session_locations;
CREATE POLICY "GM can manage session_locations"
  ON campaign_session_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_session(session_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_session_npcs
DROP POLICY IF EXISTS "Users can view session_npcs" ON campaign_session_npcs;
CREATE POLICY "Users can view session_npcs"
  ON campaign_session_npcs FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_session(session_id)));

DROP POLICY IF EXISTS "GM can manage session_npcs" ON campaign_session_npcs;
CREATE POLICY "GM can manage session_npcs"
  ON campaign_session_npcs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_session(session_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_session_npc_locations
DROP POLICY IF EXISTS "Users can view session_npc_locations" ON campaign_session_npc_locations;
CREATE POLICY "Users can view session_npc_locations"
  ON campaign_session_npc_locations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM campaign_session_npcs snpc
      WHERE snpc.id = session_npc_id
      AND user_can_access_campaign(get_campaign_id_from_session(snpc.session_id))
    )
  );

DROP POLICY IF EXISTS "GM can manage session_npc_locations" ON campaign_session_npc_locations;
CREATE POLICY "GM can manage session_npc_locations"
  ON campaign_session_npc_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaign_session_npcs snpc
      JOIN campaigns c ON c.id = get_campaign_id_from_session(snpc.session_id)
      WHERE snpc.id = session_npc_id
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_session_npc_quests
DROP POLICY IF EXISTS "Users can view session_npc_quests" ON campaign_session_npc_quests;
CREATE POLICY "Users can view session_npc_quests"
  ON campaign_session_npc_quests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM campaign_session_npcs snpc
      WHERE snpc.id = session_npc_id
      AND user_can_access_campaign(get_campaign_id_from_session(snpc.session_id))
    )
  );

DROP POLICY IF EXISTS "GM can manage session_npc_quests" ON campaign_session_npc_quests;
CREATE POLICY "GM can manage session_npc_quests"
  ON campaign_session_npc_quests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaign_session_npcs snpc
      JOIN campaigns c ON c.id = get_campaign_id_from_session(snpc.session_id)
      WHERE snpc.id = session_npc_id
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_session_quests
DROP POLICY IF EXISTS "Users can view session_quests" ON campaign_session_quests;
CREATE POLICY "Users can view session_quests"
  ON campaign_session_quests FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_session(session_id)));

DROP POLICY IF EXISTS "GM can manage session_quests" ON campaign_session_quests;
CREATE POLICY "GM can manage session_quests"
  ON campaign_session_quests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_session(session_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_session_organizations
DROP POLICY IF EXISTS "Users can view session_organizations" ON campaign_session_organizations;
CREATE POLICY "Users can view session_organizations"
  ON campaign_session_organizations FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_session(session_id)));

DROP POLICY IF EXISTS "GM can manage session_organizations" ON campaign_session_organizations;
CREATE POLICY "GM can manage session_organizations"
  ON campaign_session_organizations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_session(session_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quest_npcs
DROP POLICY IF EXISTS "Users can view quest_npcs" ON campaign_quest_npcs;
CREATE POLICY "Users can view quest_npcs"
  ON campaign_quest_npcs FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_quest(quest_id)));

DROP POLICY IF EXISTS "GM can manage quest_npcs" ON campaign_quest_npcs;
CREATE POLICY "GM can manage quest_npcs"
  ON campaign_quest_npcs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_quest(quest_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quest_npc_locations
DROP POLICY IF EXISTS "Users can view quest_npc_locations" ON campaign_quest_npc_locations;
CREATE POLICY "Users can view quest_npc_locations"
  ON campaign_quest_npc_locations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_npcs qnpc
      WHERE qnpc.id = quest_npc_id
      AND user_can_access_campaign(get_campaign_id_from_quest(qnpc.quest_id))
    )
  );

DROP POLICY IF EXISTS "GM can manage quest_npc_locations" ON campaign_quest_npc_locations;
CREATE POLICY "GM can manage quest_npc_locations"
  ON campaign_quest_npc_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_npcs qnpc
      JOIN campaigns c ON c.id = get_campaign_id_from_quest(qnpc.quest_id)
      WHERE qnpc.id = quest_npc_id
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quest_npc_sessions
DROP POLICY IF EXISTS "Users can view quest_npc_sessions" ON campaign_quest_npc_sessions;
CREATE POLICY "Users can view quest_npc_sessions"
  ON campaign_quest_npc_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_npcs qnpc
      WHERE qnpc.id = quest_npc_id
      AND user_can_access_campaign(get_campaign_id_from_quest(qnpc.quest_id))
    )
  );

DROP POLICY IF EXISTS "GM can manage quest_npc_sessions" ON campaign_quest_npc_sessions;
CREATE POLICY "GM can manage quest_npc_sessions"
  ON campaign_quest_npc_sessions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_npcs qnpc
      JOIN campaigns c ON c.id = get_campaign_id_from_quest(qnpc.quest_id)
      WHERE qnpc.id = quest_npc_id
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quest_characters
DROP POLICY IF EXISTS "Users can view quest_characters" ON campaign_quest_characters;
CREATE POLICY "Users can view quest_characters"
  ON campaign_quest_characters FOR SELECT
  USING (user_can_access_campaign(get_campaign_id_from_quest(quest_id)));

DROP POLICY IF EXISTS "GM can manage quest_characters" ON campaign_quest_characters;
CREATE POLICY "GM can manage quest_characters"
  ON campaign_quest_characters FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      WHERE c.id = get_campaign_id_from_quest(quest_id)
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quest_character_locations
DROP POLICY IF EXISTS "Users can view quest_character_locations" ON campaign_quest_character_locations;
CREATE POLICY "Users can view quest_character_locations"
  ON campaign_quest_character_locations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_characters qc
      WHERE qc.id = quest_character_id
      AND user_can_access_campaign(get_campaign_id_from_quest(qc.quest_id))
    )
  );

DROP POLICY IF EXISTS "GM can manage quest_character_locations" ON campaign_quest_character_locations;
CREATE POLICY "GM can manage quest_character_locations"
  ON campaign_quest_character_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_characters qc
      JOIN campaigns c ON c.id = get_campaign_id_from_quest(qc.quest_id)
      WHERE qc.id = quest_character_id
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- campaign_quest_character_sessions
DROP POLICY IF EXISTS "Users can view quest_character_sessions" ON campaign_quest_character_sessions;
CREATE POLICY "Users can view quest_character_sessions"
  ON campaign_quest_character_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_characters qc
      WHERE qc.id = quest_character_id
      AND user_can_access_campaign(get_campaign_id_from_quest(qc.quest_id))
    )
  );

DROP POLICY IF EXISTS "GM can manage quest_character_sessions" ON campaign_quest_character_sessions;
CREATE POLICY "GM can manage quest_character_sessions"
  ON campaign_quest_character_sessions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM campaign_quest_characters qc
      JOIN campaigns c ON c.id = get_campaign_id_from_quest(qc.quest_id)
      WHERE qc.id = quest_character_id
      AND c.gm_id = auth.uid() AND c.deleted_at IS NULL
    )
  );

-- ============================================================================
-- Scheduling Polls Policies (RLS is GM-only; share-code reads go through
-- the get_scheduling_poll_by_share_code SECURITY DEFINER RPC)
-- ============================================================================

DROP POLICY IF EXISTS scheduling_polls_gm_all ON scheduling_polls;
DROP POLICY IF EXISTS scheduling_polls_read_by_share_code ON scheduling_polls;

CREATE POLICY scheduling_polls_gm_all
  ON scheduling_polls
  FOR ALL
  TO authenticated
  USING (gm_id = auth.uid())
  WITH CHECK (gm_id = auth.uid());

CREATE POLICY scheduling_polls_read_by_share_code
  ON scheduling_polls
  FOR SELECT
  TO authenticated
  USING (gm_id = auth.uid());

-- ============================================================================
-- Soundboard Policies
-- ============================================================================

DROP POLICY IF EXISTS soundboard_tracks_gm_all ON soundboard_tracks;
CREATE POLICY soundboard_tracks_gm_all
  ON soundboard_tracks
  FOR ALL
  TO authenticated
  USING (gm_id = auth.uid())
  WITH CHECK (gm_id = auth.uid());

DROP POLICY IF EXISTS soundboard_presets_gm_all ON soundboard_presets;
CREATE POLICY soundboard_presets_gm_all
  ON soundboard_presets
  FOR ALL
  TO authenticated
  USING (gm_id = auth.uid())
  WITH CHECK (gm_id = auth.uid());

-- ============================================================================
-- Group Check Policies
-- (membership derives from campaigns via user_can_access_campaign — the
--  original migration referenced a campaign_members table that does not
--  exist in this schema)
-- ============================================================================

DROP POLICY IF EXISTS "Campaign members can read group checks" ON group_checks;
CREATE POLICY "Campaign members can read group checks" ON group_checks
  FOR SELECT
  USING (user_can_access_campaign(campaign_id));

DROP POLICY IF EXISTS "Campaign members can create group checks" ON group_checks;
CREATE POLICY "Campaign members can create group checks" ON group_checks
  FOR INSERT
  WITH CHECK (
    user_can_access_campaign(campaign_id)
    AND created_by = auth.uid()
  );

DROP POLICY IF EXISTS "Creator can update group checks" ON group_checks;
CREATE POLICY "Creator can update group checks" ON group_checks
  FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Campaign members can read group check rolls" ON group_check_rolls;
CREATE POLICY "Campaign members can read group check rolls" ON group_check_rolls
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM group_checks gc
      WHERE gc.id = group_check_id
        AND user_can_access_campaign(gc.campaign_id)
    )
  );

DROP POLICY IF EXISTS "Users can create their own rolls" ON group_check_rolls;
CREATE POLICY "Users can create their own rolls" ON group_check_rolls
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM group_checks gc
      WHERE gc.id = group_check_id
        AND user_can_access_campaign(gc.campaign_id)
    )
  );

-- ============================================================================
-- Rules Reading Progress Policies
-- ============================================================================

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

-- ============================================================================
-- Grants
-- ============================================================================

GRANT EXECUTE ON FUNCTION campaign_invite_preview(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION join_campaign_by_invite(TEXT, TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION can_view_homebrew_content(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION can_view_homebrew_content(UUID) TO anon;
GRANT EXECUTE ON FUNCTION is_homebrew_owner(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION soft_delete_homebrew(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION fork_homebrew_content(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_homebrew_view(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION link_homebrew_to_campaign(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION unlink_homebrew_from_campaign(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_campaign_homebrew(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION link_homebrew_to_character(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION unlink_homebrew_from_character(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_character_homebrew(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION lookup_user_by_email(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION add_homebrew_collaborator(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION remove_homebrew_collaborator(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION submit_scheduling_vote(text, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION get_scheduling_poll_by_share_code(TEXT) TO authenticated, anon;

GRANT SELECT ON campaign_full_data TO authenticated;

-- ============================================================================
-- Storage: public CDN bucket for @3d-dice/dice-box-threejs textures + sounds
-- (final version of 022_dice_box_assets_bucket.sql; the bucket id is
--  game-assets). Wrapped so it does not fail when the storage schema is
--  absent. Upload via: pnpm dice-assets:upload
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'storage')
     AND to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'game-assets',
      'game-assets',
      true,
      5242880,
      array[
        'audio/mpeg',
        'audio/mp3',
        'image/webp',
        'image/png',
        'image/jpeg'
      ]
    )
    ON CONFLICT (id) DO UPDATE
    SET
      public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'storage')
     AND to_regclass('storage.objects') IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects'
        AND policyname = 'game_assets_public_read'
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON storage.objects FOR SELECT TO public USING (bucket_id = %L)',
        'game_assets_public_read',
        'game-assets'
      );
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects'
        AND policyname = 'game_assets_authenticated_insert'
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = %L)',
        'game_assets_authenticated_insert',
        'game-assets'
      );
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects'
        AND policyname = 'game_assets_authenticated_update'
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = %L) WITH CHECK (bucket_id = %L)',
        'game_assets_authenticated_update',
        'game-assets',
        'game-assets'
      );
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects'
        AND policyname = 'game_assets_authenticated_delete'
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON storage.objects FOR DELETE TO authenticated USING (bucket_id = %L)',
        'game_assets_authenticated_delete',
        'game-assets'
      );
    END IF;
  END IF;
END $$;

-- ============================================================================
-- Role grants — hosted Supabase default posture: broad table/sequence/routine
-- privileges for anon + authenticated + service_role, with RLS as the actual
-- enforcement layer. `DROP SCHEMA public CASCADE` (000_reset.sql) removes the
-- project-bootstrap default ACLs, so both the current-object grants and the
-- default privileges must be restored here.
-- ============================================================================

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- ============================================================================
-- Policies complete. Database is fully migrated.
-- ============================================================================
