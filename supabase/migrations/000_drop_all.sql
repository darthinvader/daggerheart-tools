-- ============================================================================
-- DROP ALL - Complete Database Reset
-- ============================================================================
-- WARNING: This will delete ALL data and schema objects!
-- Run this ONLY on development databases.
-- ============================================================================

-- Remove from realtime publication first
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE characters;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE campaigns;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Drop triggers (newer tables)
DROP TRIGGER IF EXISTS update_scheduling_polls_updated_at ON scheduling_polls;
DROP TRIGGER IF EXISTS update_soundboard_tracks_updated_at ON soundboard_tracks;
DROP TRIGGER IF EXISTS update_soundboard_presets_updated_at ON soundboard_presets;
DROP TRIGGER IF EXISTS update_standalone_battles_updated_at ON standalone_battles;
DROP TRIGGER IF EXISTS update_campaign_organizations_updated_at ON campaign_organizations;
DROP TRIGGER IF EXISTS update_campaign_npcs_updated_at ON campaign_npcs;
DROP TRIGGER IF EXISTS update_campaign_locations_updated_at ON campaign_locations;
DROP TRIGGER IF EXISTS update_campaign_quests_updated_at ON campaign_quests;
DROP TRIGGER IF EXISTS update_campaign_sessions_updated_at ON campaign_sessions;
DROP TRIGGER IF EXISTS update_campaign_session_npcs_updated_at ON campaign_session_npcs;
DROP TRIGGER IF EXISTS update_campaign_quest_npcs_updated_at ON campaign_quest_npcs;
DROP TRIGGER IF EXISTS update_campaign_quest_characters_updated_at ON campaign_quest_characters;

-- Drop original triggers
DROP TRIGGER IF EXISTS update_homebrew_content_updated_at ON homebrew_content;
DROP TRIGGER IF EXISTS homebrew_stars_count_trigger ON homebrew_stars;
DROP TRIGGER IF EXISTS update_homebrew_collections_updated_at ON homebrew_collections;
DROP TRIGGER IF EXISTS homebrew_collection_items_count_trigger ON homebrew_collection_items;
DROP TRIGGER IF EXISTS update_homebrew_comments_updated_at ON homebrew_comments;
DROP TRIGGER IF EXISTS homebrew_comments_count_trigger ON homebrew_comments;
DROP TRIGGER IF EXISTS update_characters_updated_at ON characters;
DROP TRIGGER IF EXISTS update_campaigns_updated_at ON campaigns;

-- Drop functions (CASCADE removes dependent policies)
DROP FUNCTION IF EXISTS get_scheduling_poll_by_share_code(TEXT) CASCADE;
DROP FUNCTION IF EXISTS submit_scheduling_vote(TEXT, TEXT, JSONB) CASCADE;
DROP FUNCTION IF EXISTS user_can_access_campaign(UUID) CASCADE;
DROP FUNCTION IF EXISTS calendar_total_event_count(JSONB) CASCADE;
DROP FUNCTION IF EXISTS get_campaign_id_from_npc(UUID) CASCADE;
DROP FUNCTION IF EXISTS get_campaign_id_from_location(UUID) CASCADE;
DROP FUNCTION IF EXISTS get_campaign_id_from_quest(UUID) CASCADE;
DROP FUNCTION IF EXISTS get_campaign_id_from_session(UUID) CASCADE;
DROP FUNCTION IF EXISTS get_campaign_id_from_organization(UUID) CASCADE;
DROP FUNCTION IF EXISTS soft_delete_homebrew(UUID) CASCADE;
DROP FUNCTION IF EXISTS fork_homebrew_content(UUID) CASCADE;
DROP FUNCTION IF EXISTS link_homebrew_to_campaign(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS unlink_homebrew_from_campaign(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS get_campaign_homebrew(UUID) CASCADE;
DROP FUNCTION IF EXISTS increment_homebrew_view(UUID) CASCADE;
DROP FUNCTION IF EXISTS can_view_homebrew_content(UUID) CASCADE;
DROP FUNCTION IF EXISTS update_homebrew_star_count_from_stars() CASCADE;
DROP FUNCTION IF EXISTS update_homebrew_star_count_from_collections() CASCADE;
DROP FUNCTION IF EXISTS update_homebrew_comment_count() CASCADE;
DROP FUNCTION IF EXISTS link_homebrew_to_character(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS unlink_homebrew_from_character(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS get_character_homebrew(UUID) CASCADE;
DROP FUNCTION IF EXISTS campaign_invite_preview(TEXT) CASCADE;
DROP FUNCTION IF EXISTS join_campaign_by_invite(TEXT, TEXT, UUID, TEXT) CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Drop tables (order matters due to foreign keys)
-- Junction tables first
DROP TABLE IF EXISTS campaign_quest_character_sessions CASCADE;
DROP TABLE IF EXISTS campaign_quest_character_locations CASCADE;
DROP TABLE IF EXISTS campaign_quest_npc_sessions CASCADE;
DROP TABLE IF EXISTS campaign_quest_npc_locations CASCADE;
DROP TABLE IF EXISTS campaign_session_npc_quests CASCADE;
DROP TABLE IF EXISTS campaign_session_npc_locations CASCADE;
DROP TABLE IF EXISTS campaign_session_organizations CASCADE;
DROP TABLE IF EXISTS campaign_session_quests CASCADE;
DROP TABLE IF EXISTS campaign_session_locations CASCADE;
DROP TABLE IF EXISTS campaign_session_npcs CASCADE;
DROP TABLE IF EXISTS campaign_location_quests CASCADE;
DROP TABLE IF EXISTS campaign_organization_quests CASCADE;
DROP TABLE IF EXISTS campaign_organization_locations CASCADE;
DROP TABLE IF EXISTS campaign_organization_relationships CASCADE;
DROP TABLE IF EXISTS campaign_npc_locations CASCADE;
DROP TABLE IF EXISTS campaign_npc_relationships CASCADE;
DROP TABLE IF EXISTS campaign_npc_organizations CASCADE;
DROP TABLE IF EXISTS campaign_quest_characters CASCADE;
DROP TABLE IF EXISTS campaign_quest_npcs CASCADE;
-- Entity tables
DROP TABLE IF EXISTS campaign_sessions CASCADE;
DROP TABLE IF EXISTS campaign_quests CASCADE;
DROP TABLE IF EXISTS campaign_locations CASCADE;
DROP TABLE IF EXISTS campaign_npcs CASCADE;
DROP TABLE IF EXISTS campaign_organizations CASCADE;
-- Homebrew tables
DROP TABLE IF EXISTS homebrew_character_links CASCADE;
DROP TABLE IF EXISTS homebrew_comments CASCADE;
DROP TABLE IF EXISTS homebrew_collection_items CASCADE;
DROP TABLE IF EXISTS homebrew_collections CASCADE;
DROP TABLE IF EXISTS homebrew_stars CASCADE;
DROP TABLE IF EXISTS homebrew_content CASCADE;
-- Other tables
DROP TABLE IF EXISTS soundboard_presets CASCADE;
DROP TABLE IF EXISTS soundboard_tracks CASCADE;
DROP TABLE IF EXISTS scheduling_polls CASCADE;
DROP TABLE IF EXISTS standalone_battles CASCADE;
DROP TABLE IF EXISTS campaigns CASCADE;
DROP TABLE IF EXISTS characters CASCADE;

-- Drop view
DROP VIEW IF EXISTS campaign_full_data;

-- Drop types
DROP TYPE IF EXISTS campaign_quest_priority CASCADE;
DROP TYPE IF EXISTS campaign_quest_status CASCADE;
DROP TYPE IF EXISTS campaign_quest_type CASCADE;
DROP TYPE IF EXISTS campaign_npc_status CASCADE;
DROP TYPE IF EXISTS campaign_location_type CASCADE;
DROP TYPE IF EXISTS campaign_organization_type CASCADE;
DROP TYPE IF EXISTS homebrew_visibility CASCADE;
DROP TYPE IF EXISTS homebrew_content_type CASCADE;

-- ============================================================================
-- Database is now empty. Run migrations in order starting with 001_schema.sql.
-- ============================================================================
