-- ============================================================================
-- SCHEMA - Extensions, Enums, All Tables (final columns), Constraints, Indexes
-- ============================================================================
-- Consolidated from migrations 001-026. Produces the final database state on
-- an empty public schema. Calendar CHECK constraints that depend on the
-- calendar_total_event_count() function live in 002_functions.sql.
-- ============================================================================

-- ============================================================================
-- Extensions
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- Enums
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE homebrew_content_type AS ENUM (
    'adversary',
    'environment',
    'domain_card',
    'class',
    'subclass',
    'ancestry',
    'community',
    'equipment',
    'item'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Final three-state visibility model (campaign_only retired).
DO $$ BEGIN
  CREATE TYPE homebrew_visibility AS ENUM (
    'private',
    'draft',
    'public'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE campaign_npc_status AS ENUM ('active', 'deceased', 'missing', 'retired');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE campaign_quest_type AS ENUM ('main', 'side', 'personal', 'faction', 'rumor', 'hook');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE campaign_quest_status AS ENUM ('available', 'active', 'completed', 'failed', 'abandoned');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE campaign_quest_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE campaign_location_type AS ENUM ('city', 'town', 'village', 'dungeon', 'wilderness', 'landmark', 'building', 'region', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE campaign_organization_type AS ENUM ('guild', 'faction', 'government', 'religious', 'criminal', 'mercenary', 'merchant', 'secret', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE group_check_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE rules_progress_track AS ENUM ('player', 'gm');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- Characters Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,

  -- Identity
  identity JSONB NOT NULL DEFAULT '{
    "name": "New Character",
    "pronouns": "",
    "ancestry": "",
    "community": "",
    "description": "",
    "calling": "",
    "descriptionDetails": {
      "eyes": "",
      "hair": "",
      "skin": "",
      "body": "",
      "clothing": "",
      "mannerisms": "",
      "other": ""
    },
    "connections": []
  }'::jsonb,

  -- Class selection
  class_draft JSONB NOT NULL DEFAULT '{"mode": "standard"}'::jsonb,

  -- Domain cards
  domains JSONB NOT NULL DEFAULT '{
    "loadout": [],
    "vault": [],
    "creationComplete": false
  }'::jsonb,

  -- Equipment
  equipment JSONB NOT NULL DEFAULT '{
    "items": [],
    "consumables": {}
  }'::jsonb,

  -- Inventory
  inventory JSONB NOT NULL DEFAULT '{
    "slots": [],
    "maxItems": 50,
    "currentWeight": 0,
    "unlimitedSlots": false,
    "unlimitedQuantity": false,
    "metadata": {}
  }'::jsonb,

  -- Progression
  progression JSONB NOT NULL DEFAULT '{
    "currentLevel": 1,
    "currentTier": "1",
    "availablePoints": 2,
    "spentOptions": {}
  }'::jsonb,

  -- Resources
  resources JSONB NOT NULL DEFAULT '{
    "hp": {"current": 6, "max": 6},
    "stress": {"current": 0, "max": 6},
    "evasion": 10,
    "hope": {"current": 2, "max": 6},
    "proficiency": 1,
    "armorScore": {"current": 0, "max": 0},
    "gold": {
      "handfuls": 0,
      "bags": 0,
      "chests": 0,
      "coins": 0,
      "showCoins": false,
      "displayDenomination": "handfuls"
    },
    "autoCalculateHp": true,
    "autoCalculateEvasion": true,
    "autoCalculateArmorScore": true,
    "autoCalculateThresholds": true
  }'::jsonb,

  -- Core scores
  core_scores JSONB DEFAULT NULL,

  -- Traits
  traits JSONB NOT NULL DEFAULT '{
    "Agility": {"value": 0, "bonus": 0, "marked": false},
    "Strength": {"value": 0, "bonus": 0, "marked": false},
    "Finesse": {"value": 0, "bonus": 0, "marked": false},
    "Instinct": {"value": 0, "bonus": 0, "marked": false},
    "Presence": {"value": 0, "bonus": 0, "marked": false},
    "Knowledge": {"value": 0, "bonus": 0, "marked": false}
  }'::jsonb,

  -- Conditions
  conditions JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Features
  features JSONB NOT NULL DEFAULT '{}'::jsonb,
  custom_features JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Thresholds
  thresholds JSONB DEFAULT NULL,

  -- Leveling
  leveling JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience INTEGER NOT NULL DEFAULT 0,
  experiences JSONB NOT NULL DEFAULT '{"items": []}'::jsonb,

  -- Companion
  companion JSONB DEFAULT NULL,
  companion_enabled BOOLEAN NOT NULL DEFAULT false,
  companion_hope_filled BOOLEAN NOT NULL DEFAULT false,

  -- Scars
  scars JSONB NOT NULL DEFAULT '[]'::jsonb,
  extra_hope_slots INTEGER NOT NULL DEFAULT 0,

  -- Trackers
  countdowns JSONB NOT NULL DEFAULT '[]'::jsonb,
  sessions JSONB NOT NULL DEFAULT '[]'::jsonb,
  current_session_id UUID DEFAULT NULL,

  -- Notes
  notes JSONB NOT NULL DEFAULT '[]'::jsonb,
  downtime_activities JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Quick view
  quick_view JSONB NOT NULL DEFAULT '{
    "sections": {
      "traits": true,
      "vitals": true,
      "coreScores": true,
      "thresholds": true,
      "ancestry": true,
      "community": true,
      "class": true,
      "gold": true,
      "conditions": true,
      "companion": true,
      "experiences": true,
      "equipment": true,
      "loadout": true,
      "inventory": true
    }
  }'::jsonb,

  -- Flags
  is_new_character BOOLEAN NOT NULL DEFAULT true,
  deleted_at TIMESTAMPTZ DEFAULT NULL,

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Beastform (Druid polymorphism support)
  beastform JSONB NOT NULL DEFAULT '{
    "active": false,
    "formId": null,
    "activationMethod": null,
    "evolutionBonusTrait": null,
    "activatedAt": null
  }'::jsonb,
  beastform_enabled BOOLEAN NOT NULL DEFAULT false,

  -- Campaign notes (GM-facing) and custom table action shortcuts
  campaign_notes TEXT NOT NULL DEFAULT '',
  table_actions JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Optimistic locking for character sync (offline outbox flush)
  client_revision INTEGER NOT NULL DEFAULT 0,

  -- Last-write metadata: { hlc: { wallTime, logical, deviceId }, deviceLabel, editedAt }
  sync_metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON COLUMN characters.beastform IS 'Stores the current beastform state for Druid characters (polymorph mode)';
COMMENT ON COLUMN characters.client_revision IS 'Incremented on each successful update; used for offline sync conflict detection.';
COMMENT ON COLUMN characters.sync_metadata IS 'Last-write metadata: { hlc: { wallTime, logical, deviceId }, deviceLabel, editedAt }';

-- Character indexes
CREATE INDEX IF NOT EXISTS idx_characters_user_id ON characters(user_id);
CREATE INDEX IF NOT EXISTS idx_characters_name ON characters((identity->>'name'));
CREATE INDEX IF NOT EXISTS idx_characters_class ON characters((class_draft->>'className'));
CREATE INDEX IF NOT EXISTS idx_characters_level ON characters((progression->>'currentLevel'));
CREATE INDEX IF NOT EXISTS idx_characters_deleted_at ON characters(deleted_at);
CREATE INDEX IF NOT EXISTS idx_characters_current_session_id
  ON characters (current_session_id)
  WHERE current_session_id IS NOT NULL;

-- ============================================================================
-- Campaigns Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  frame JSONB NOT NULL DEFAULT '{}'::jsonb,
  gm_id UUID NOT NULL,
  players JSONB NOT NULL DEFAULT '[]'::jsonb,
  sessions JSONB NOT NULL DEFAULT '[]'::jsonb,
  npcs JSONB NOT NULL DEFAULT '[]'::jsonb,
  locations JSONB NOT NULL DEFAULT '[]'::jsonb,
  quests JSONB NOT NULL DEFAULT '[]'::jsonb,
  story_threads JSONB NOT NULL DEFAULT '[]'::jsonb,
  organizations JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Session prep
  session_prep_checklist JSONB NOT NULL DEFAULT '[
    {"id": "default-1", "text": "Review last session notes", "checked": false},
    {"id": "default-2", "text": "Check active quests & objectives", "checked": false},
    {"id": "default-3", "text": "Prepare 2-3 NPC voices/mannerisms", "checked": false},
    {"id": "default-4", "text": "Have a yes, and backup plan", "checked": false},
    {"id": "default-5", "text": "Note player character goals", "checked": false},
    {"id": "default-6", "text": "Prepare one memorable description", "checked": false},
    {"id": "default-7", "text": "Check the Fear track", "checked": false}
  ]'::jsonb,

  -- Battles (battle tracker states)
  battles JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Party-wide shared inventory / loot
  party_inventory JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Campaign phase (story arc progression)
  phase TEXT NOT NULL DEFAULT 'act-1',

  -- Beast Feast cooking state + feature toggle
  beast_feast JSONB DEFAULT NULL,
  beast_feast_enabled BOOLEAN NOT NULL DEFAULT false,

  -- Session Zero framework (optional, null = not yet filled out)
  session_zero JSONB DEFAULT NULL,

  -- Calendar feature toggle + state (NULL = never initialised)
  calendar_enabled BOOLEAN NOT NULL DEFAULT false,
  calendar JSONB DEFAULT NULL,

  -- Shop feature
  shop_enabled BOOLEAN NOT NULL DEFAULT false,
  shop_settings JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Invite
  invite_code TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  notes TEXT NOT NULL DEFAULT '',

  -- Soft delete
  deleted_at TIMESTAMPTZ DEFAULT NULL,

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Calendar payload guards that do not depend on functions live here;
-- calendar_max_calendars / calendar_total_events_max are added in
-- 002_functions.sql (they call calendar_total_event_count()).
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS calendar_max_size;
ALTER TABLE campaigns ADD CONSTRAINT calendar_max_size
  CHECK (calendar IS NULL OR octet_length(calendar::text) <= 1048576);

-- Campaign indexes
CREATE INDEX IF NOT EXISTS idx_campaigns_gm_id ON campaigns(gm_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_name ON campaigns(name);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_deleted_at ON campaigns(deleted_at);
CREATE INDEX IF NOT EXISTS idx_campaigns_invite_code ON campaigns(invite_code);

-- ============================================================================
-- Homebrew Content Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS homebrew_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL,
  content_type homebrew_content_type NOT NULL,
  visibility homebrew_visibility NOT NULL DEFAULT 'private',
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  tags TEXT[] NOT NULL DEFAULT '{}',
  forked_from UUID REFERENCES homebrew_content(id) ON DELETE SET NULL,
  forked_from_name TEXT,
  campaign_links UUID[] NOT NULL DEFAULT '{}',

  -- Counts
  fork_count INTEGER NOT NULL DEFAULT 0,
  view_count INTEGER NOT NULL DEFAULT 0,
  star_count INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,

  -- Soft delete
  deleted_at TIMESTAMPTZ DEFAULT NULL,

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Visibility guard (belt-and-braces alongside the enum type).
ALTER TABLE homebrew_content
  DROP CONSTRAINT IF EXISTS homebrew_content_visibility_check;

ALTER TABLE homebrew_content
  ADD CONSTRAINT homebrew_content_visibility_check
  CHECK (visibility IN ('private', 'draft', 'public'));

-- Homebrew indexes
CREATE INDEX IF NOT EXISTS idx_homebrew_owner_id ON homebrew_content(owner_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_content_type ON homebrew_content(content_type);
CREATE INDEX IF NOT EXISTS idx_homebrew_visibility ON homebrew_content(visibility);
CREATE INDEX IF NOT EXISTS idx_homebrew_name ON homebrew_content(name);
CREATE INDEX IF NOT EXISTS idx_homebrew_deleted_at ON homebrew_content(deleted_at);
CREATE INDEX IF NOT EXISTS idx_homebrew_campaign_links ON homebrew_content USING GIN(campaign_links);
CREATE INDEX IF NOT EXISTS idx_homebrew_tags ON homebrew_content USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_homebrew_owner_type ON homebrew_content(owner_id, content_type) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_homebrew_public ON homebrew_content(visibility, content_type) WHERE visibility = 'public' AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_homebrew_forked_from ON homebrew_content(forked_from) WHERE forked_from IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_homebrew_star_count ON homebrew_content(star_count);
CREATE INDEX IF NOT EXISTS idx_homebrew_comment_count ON homebrew_content(comment_count);

-- ============================================================================
-- Homebrew Stars Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS homebrew_stars (
  homebrew_id UUID NOT NULL REFERENCES homebrew_content(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (homebrew_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_homebrew_stars_user_id ON homebrew_stars(user_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_stars_homebrew_id ON homebrew_stars(homebrew_id);

-- ============================================================================
-- Homebrew Collections Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS homebrew_collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_quicklist BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_homebrew_collections_owner_quicklist
  ON homebrew_collections(owner_id)
  WHERE is_quicklist = TRUE AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_homebrew_collections_owner_id ON homebrew_collections(owner_id);

-- ============================================================================
-- Homebrew Collection Items Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS homebrew_collection_items (
  collection_id UUID NOT NULL REFERENCES homebrew_collections(id) ON DELETE CASCADE,
  homebrew_id UUID NOT NULL REFERENCES homebrew_content(id) ON DELETE CASCADE,
  added_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (collection_id, homebrew_id)
);

CREATE INDEX IF NOT EXISTS idx_homebrew_collection_items_homebrew_id ON homebrew_collection_items(homebrew_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_collection_items_collection_id ON homebrew_collection_items(collection_id);

-- ============================================================================
-- Homebrew Comments Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS homebrew_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  homebrew_id UUID NOT NULL REFERENCES homebrew_content(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  body TEXT NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_homebrew_comments_homebrew_id ON homebrew_comments(homebrew_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_comments_author_id ON homebrew_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_comments_deleted_at ON homebrew_comments(deleted_at);

-- ============================================================================
-- Homebrew Character Links Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS homebrew_character_links (
  homebrew_id UUID NOT NULL REFERENCES homebrew_content(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  added_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (homebrew_id, character_id)
);

CREATE INDEX IF NOT EXISTS idx_homebrew_character_links_homebrew_id ON homebrew_character_links(homebrew_id);
CREATE INDEX IF NOT EXISTS idx_homebrew_character_links_character_id ON homebrew_character_links(character_id);

-- ============================================================================
-- Homebrew Collaborators Table
-- ============================================================================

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

-- ============================================================================
-- Homebrew Revisions Table (linear revision history)
-- ============================================================================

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

-- ============================================================================
-- Standalone Battles Table (non-campaign battle tracker)
-- ============================================================================

CREATE TABLE IF NOT EXISTS standalone_battles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL DEFAULT 'Untitled Battle',
  state JSONB NOT NULL DEFAULT '{}'::jsonb,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_standalone_battles_owner_id ON standalone_battles(owner_id);
CREATE INDEX IF NOT EXISTS idx_standalone_battles_deleted_at ON standalone_battles(deleted_at);

-- ============================================================================
-- Campaign Organizations Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS campaign_organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,

  -- Core fields
  name TEXT NOT NULL,
  type campaign_organization_type NOT NULL DEFAULT 'other',
  description TEXT NOT NULL DEFAULT '',
  goals_objectives TEXT NOT NULL DEFAULT '',

  -- Secret info (GM only)
  secrets TEXT NOT NULL DEFAULT '',

  -- Headquarters location (single link; FK added after locations table exists)
  headquarters_id UUID DEFAULT NULL,

  -- Metadata
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaign_organizations_campaign_id ON campaign_organizations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_organizations_name ON campaign_organizations(name);
CREATE INDEX IF NOT EXISTS idx_campaign_organizations_type ON campaign_organizations(type);
CREATE INDEX IF NOT EXISTS idx_campaign_organizations_tags ON campaign_organizations USING GIN(tags);

-- ============================================================================
-- Campaign NPCs Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS campaign_npcs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,

  -- Core fields
  name TEXT NOT NULL,
  title_role TEXT NOT NULL DEFAULT '',
  status campaign_npc_status NOT NULL DEFAULT 'active',

  -- Description
  description TEXT NOT NULL DEFAULT '',
  personality TEXT NOT NULL DEFAULT '',
  motivation TEXT NOT NULL DEFAULT '',
  background_history TEXT NOT NULL DEFAULT '',

  -- Secret info (GM only)
  secrets TEXT NOT NULL DEFAULT '',

  -- NPC disposition (friendly, neutral, cautious, hostile, unknown)
  disposition TEXT NOT NULL DEFAULT 'neutral',

  -- Legacy faction field (for backwards compatibility, prefer organization link)
  faction TEXT NOT NULL DEFAULT '',

  -- Metadata
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaign_npcs_campaign_id ON campaign_npcs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_npcs_name ON campaign_npcs(name);
CREATE INDEX IF NOT EXISTS idx_campaign_npcs_status ON campaign_npcs(status);
CREATE INDEX IF NOT EXISTS idx_campaign_npcs_tags ON campaign_npcs USING GIN(tags);

-- ============================================================================
-- Campaign Locations Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS campaign_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,

  -- Core fields
  name TEXT NOT NULL,
  type campaign_location_type NOT NULL DEFAULT 'other',
  description TEXT NOT NULL DEFAULT '',
  current_state TEXT NOT NULL DEFAULT '',
  history_lore TEXT NOT NULL DEFAULT '',

  -- Secret info (GM only)
  secrets TEXT NOT NULL DEFAULT '',

  -- Location atmosphere (freeform text)
  atmosphere TEXT NOT NULL DEFAULT '',

  -- Points of Interest (embedded JSONB array)
  -- POI structure: [{name: string, description: string, significance: string}]
  points_of_interest JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Metadata
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaign_locations_campaign_id ON campaign_locations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_locations_name ON campaign_locations(name);
CREATE INDEX IF NOT EXISTS idx_campaign_locations_type ON campaign_locations(type);
CREATE INDEX IF NOT EXISTS idx_campaign_locations_tags ON campaign_locations USING GIN(tags);

-- ============================================================================
-- Campaign Quests Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS campaign_quests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,

  -- Core fields
  title TEXT NOT NULL,
  status campaign_quest_status NOT NULL DEFAULT 'available',
  priority campaign_quest_priority NOT NULL DEFAULT 'medium',
  type campaign_quest_type NOT NULL DEFAULT 'side',
  description TEXT NOT NULL DEFAULT '',

  -- Objectives and rewards (embedded JSONB arrays)
  -- Objectives structure: [{id: string, text: string, completed: boolean}]
  -- Rewards structure: [{id: string, description: string}]
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  rewards JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Story elements
  foreshadowing TEXT NOT NULL DEFAULT '',
  consequences TEXT NOT NULL DEFAULT '',

  -- Metadata
  notes TEXT NOT NULL DEFAULT '',

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaign_quests_campaign_id ON campaign_quests(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quests_title ON campaign_quests(title);
CREATE INDEX IF NOT EXISTS idx_campaign_quests_status ON campaign_quests(status);
CREATE INDEX IF NOT EXISTS idx_campaign_quests_type ON campaign_quests(type);

-- ============================================================================
-- Campaign Sessions Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS campaign_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,

  -- Core fields
  session_number INTEGER NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  date_played DATE DEFAULT NULL,
  summary TEXT NOT NULL DEFAULT '',

  -- Session status, agenda, rewards
  status TEXT NOT NULL DEFAULT 'planned',
  agenda TEXT NOT NULL DEFAULT '',
  rewards TEXT NOT NULL DEFAULT '',

  -- Key highlights (embedded JSONB array of strings)
  key_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Legacy fields for player notes
  player_notes JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(campaign_id, session_number)
);

CREATE INDEX IF NOT EXISTS idx_campaign_sessions_campaign_id ON campaign_sessions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_sessions_session_number ON campaign_sessions(session_number);
CREATE INDEX IF NOT EXISTS idx_campaign_sessions_date_played ON campaign_sessions(date_played);
CREATE INDEX IF NOT EXISTS idx_campaign_sessions_status ON campaign_sessions (status);

-- ============================================================================
-- Junction Tables for Many-to-Many Relationships
-- ============================================================================

-- NPC <-> Organization (Key Members, Allies, Enemies)
CREATE TABLE IF NOT EXISTS campaign_npc_organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  npc_id UUID NOT NULL REFERENCES campaign_npcs(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES campaign_organizations(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'member', -- 'member', 'ally', 'enemy', 'leader'

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(npc_id, organization_id, relationship_type)
);

CREATE INDEX IF NOT EXISTS idx_campaign_npc_organizations_npc_id ON campaign_npc_organizations(npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_npc_organizations_org_id ON campaign_npc_organizations(organization_id);

-- NPC <-> NPC (Allies, Enemies)
CREATE TABLE IF NOT EXISTS campaign_npc_relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  npc_id UUID NOT NULL REFERENCES campaign_npcs(id) ON DELETE CASCADE,
  related_npc_id UUID NOT NULL REFERENCES campaign_npcs(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'ally', -- 'ally', 'enemy', 'neutral'

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(npc_id, related_npc_id),
  CHECK(npc_id != related_npc_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_npc_relationships_npc_id ON campaign_npc_relationships(npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_npc_relationships_related_id ON campaign_npc_relationships(related_npc_id);

-- NPC <-> Location
CREATE TABLE IF NOT EXISTS campaign_npc_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  npc_id UUID NOT NULL REFERENCES campaign_npcs(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(npc_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_npc_locations_npc_id ON campaign_npc_locations(npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_npc_locations_location_id ON campaign_npc_locations(location_id);

-- Organization <-> Organization (Allies, Enemies)
CREATE TABLE IF NOT EXISTS campaign_organization_relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES campaign_organizations(id) ON DELETE CASCADE,
  related_organization_id UUID NOT NULL REFERENCES campaign_organizations(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'ally', -- 'ally', 'enemy', 'neutral'

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(organization_id, related_organization_id),
  CHECK(organization_id != related_organization_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_org_relationships_org_id ON campaign_organization_relationships(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaign_org_relationships_related_id ON campaign_organization_relationships(related_organization_id);

-- Organization <-> Location
CREATE TABLE IF NOT EXISTS campaign_organization_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES campaign_organizations(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(organization_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_org_locations_org_id ON campaign_organization_locations(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaign_org_locations_location_id ON campaign_organization_locations(location_id);

-- Organization <-> Quest
CREATE TABLE IF NOT EXISTS campaign_organization_quests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES campaign_organizations(id) ON DELETE CASCADE,
  quest_id UUID NOT NULL REFERENCES campaign_quests(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(organization_id, quest_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_org_quests_org_id ON campaign_organization_quests(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaign_org_quests_quest_id ON campaign_organization_quests(quest_id);

-- Location <-> Quest
CREATE TABLE IF NOT EXISTS campaign_location_quests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,
  quest_id UUID NOT NULL REFERENCES campaign_quests(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(location_id, quest_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_location_quests_location_id ON campaign_location_quests(location_id);
CREATE INDEX IF NOT EXISTS idx_campaign_location_quests_quest_id ON campaign_location_quests(quest_id);

-- Session <-> Location (Locations Visited)
CREATE TABLE IF NOT EXISTS campaign_session_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES campaign_sessions(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(session_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_session_locations_session_id ON campaign_session_locations(session_id);
CREATE INDEX IF NOT EXISTS idx_campaign_session_locations_location_id ON campaign_session_locations(location_id);

-- Session <-> NPC (NPCs Involved with metadata)
-- This is the "double link" - stores role, actions, notes per session-npc pair
CREATE TABLE IF NOT EXISTS campaign_session_npcs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES campaign_sessions(id) ON DELETE CASCADE,
  npc_id UUID NOT NULL REFERENCES campaign_npcs(id) ON DELETE CASCADE,

  -- Session-specific NPC info
  role TEXT NOT NULL DEFAULT '',
  actions_taken TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(session_id, npc_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_session_npcs_session_id ON campaign_session_npcs(session_id);
CREATE INDEX IF NOT EXISTS idx_campaign_session_npcs_npc_id ON campaign_session_npcs(npc_id);

-- Session-NPC <-> Location (Where the NPC was during the session)
CREATE TABLE IF NOT EXISTS campaign_session_npc_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_npc_id UUID NOT NULL REFERENCES campaign_session_npcs(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(session_npc_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_session_npc_locations_snpc_id ON campaign_session_npc_locations(session_npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_session_npc_locations_location_id ON campaign_session_npc_locations(location_id);

-- Session-NPC <-> Quest (Quests the NPC was involved in during the session)
CREATE TABLE IF NOT EXISTS campaign_session_npc_quests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_npc_id UUID NOT NULL REFERENCES campaign_session_npcs(id) ON DELETE CASCADE,
  quest_id UUID NOT NULL REFERENCES campaign_quests(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(session_npc_id, quest_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_session_npc_quests_snpc_id ON campaign_session_npc_quests(session_npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_session_npc_quests_quest_id ON campaign_session_npc_quests(quest_id);

-- Session <-> Quest
CREATE TABLE IF NOT EXISTS campaign_session_quests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES campaign_sessions(id) ON DELETE CASCADE,
  quest_id UUID NOT NULL REFERENCES campaign_quests(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(session_id, quest_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_session_quests_session_id ON campaign_session_quests(session_id);
CREATE INDEX IF NOT EXISTS idx_campaign_session_quests_quest_id ON campaign_session_quests(quest_id);

-- Session <-> Organization
CREATE TABLE IF NOT EXISTS campaign_session_organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES campaign_sessions(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES campaign_organizations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(session_id, organization_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_session_orgs_session_id ON campaign_session_organizations(session_id);
CREATE INDEX IF NOT EXISTS idx_campaign_session_orgs_org_id ON campaign_session_organizations(organization_id);

-- Quest <-> NPC (NPCs Involved in Quest with metadata)
CREATE TABLE IF NOT EXISTS campaign_quest_npcs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_id UUID NOT NULL REFERENCES campaign_quests(id) ON DELETE CASCADE,
  npc_id UUID NOT NULL REFERENCES campaign_npcs(id) ON DELETE CASCADE,

  -- Quest-specific NPC info
  role TEXT NOT NULL DEFAULT '',
  actions_taken TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(quest_id, npc_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_quest_npcs_quest_id ON campaign_quest_npcs(quest_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quest_npcs_npc_id ON campaign_quest_npcs(npc_id);

-- Quest-NPC <-> Location
CREATE TABLE IF NOT EXISTS campaign_quest_npc_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_npc_id UUID NOT NULL REFERENCES campaign_quest_npcs(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(quest_npc_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_quest_npc_locations_qnpc_id ON campaign_quest_npc_locations(quest_npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quest_npc_locations_location_id ON campaign_quest_npc_locations(location_id);

-- Quest-NPC <-> Session
CREATE TABLE IF NOT EXISTS campaign_quest_npc_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_npc_id UUID NOT NULL REFERENCES campaign_quest_npcs(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES campaign_sessions(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(quest_npc_id, session_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_quest_npc_sessions_qnpc_id ON campaign_quest_npc_sessions(quest_npc_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quest_npc_sessions_session_id ON campaign_quest_npc_sessions(session_id);

-- Quest <-> PC (Player Characters involved in Quest with metadata)
CREATE TABLE IF NOT EXISTS campaign_quest_characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_id UUID NOT NULL REFERENCES campaign_quests(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES characters(id) ON DELETE CASCADE,

  -- Quest-specific character info
  role TEXT NOT NULL DEFAULT '',
  actions_taken TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(quest_id, character_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_quest_characters_quest_id ON campaign_quest_characters(quest_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quest_characters_character_id ON campaign_quest_characters(character_id);

-- Quest-Character <-> Location
CREATE TABLE IF NOT EXISTS campaign_quest_character_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_character_id UUID NOT NULL REFERENCES campaign_quest_characters(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES campaign_locations(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(quest_character_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_quest_char_locations_qc_id ON campaign_quest_character_locations(quest_character_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quest_char_locations_location_id ON campaign_quest_character_locations(location_id);

-- Quest-Character <-> Session
CREATE TABLE IF NOT EXISTS campaign_quest_character_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_character_id UUID NOT NULL REFERENCES campaign_quest_characters(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES campaign_sessions(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(quest_character_id, session_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_quest_char_sessions_qc_id ON campaign_quest_character_sessions(quest_character_id);
CREATE INDEX IF NOT EXISTS idx_campaign_quest_char_sessions_session_id ON campaign_quest_character_sessions(session_id);

-- ============================================================================
-- Foreign key for organization headquarters (after locations table exists)
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'campaign_organizations_headquarters_id_fkey'
  ) THEN
    ALTER TABLE campaign_organizations
    ADD CONSTRAINT campaign_organizations_headquarters_id_fkey
    FOREIGN KEY (headquarters_id) REFERENCES campaign_locations(id) ON DELETE SET NULL;
  END IF;
END $$;

-- ============================================================================
-- Session Scheduling: standalone availability polls with shareable voting links
-- ============================================================================

CREATE TABLE IF NOT EXISTS scheduling_polls (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  gm_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id   uuid        REFERENCES campaigns(id) ON DELETE SET NULL,
  title         text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description   text        NOT NULL DEFAULT '',
  status        text        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'confirmed', 'archived')),
  slots         jsonb       NOT NULL DEFAULT '[]'::jsonb,
  quorum        int         NOT NULL DEFAULT 1 CHECK (quorum >= 1),
  confirmed_slot_id text,
  share_code    text        NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(6), 'hex'),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  -- Size guard: cap JSONB payload at 256 KB
  CONSTRAINT scheduling_polls_slots_size
    CHECK (octet_length(slots::text) <= 262144)
);

-- Index for share-code lookups (public voting route)
CREATE INDEX IF NOT EXISTS idx_scheduling_polls_share_code
  ON scheduling_polls (share_code);

-- Index for GM dashboard queries
CREATE INDEX IF NOT EXISTS idx_scheduling_polls_gm_id
  ON scheduling_polls (gm_id, created_at DESC);

-- Scheduling: filter by campaign
CREATE INDEX IF NOT EXISTS idx_scheduling_polls_campaign_id
  ON scheduling_polls (campaign_id);

-- ============================================================================
-- Soundboard Tracks (GM soundboard; URLs only — no file uploads)
-- ============================================================================

CREATE TABLE IF NOT EXISTS soundboard_tracks (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  gm_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id   uuid        REFERENCES campaigns(id) ON DELETE SET NULL,
  name          text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  url           text        NOT NULL CHECK (char_length(url) BETWEEN 1 AND 2048),
  source        text        NOT NULL CHECK (source IN ('youtube', 'soundcloud', 'direct')),
  category      text        NOT NULL CHECK (category IN ('ambient', 'music', 'sfx')),
  tags          jsonb       NOT NULL DEFAULT '[]'::jsonb,
  volume        numeric(3,2) NOT NULL DEFAULT 0.50 CHECK (volume >= 0 AND volume <= 1),
  loop          boolean     NOT NULL DEFAULT false,
  sort_order    int         NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_soundboard_tracks_gm_id
  ON soundboard_tracks (gm_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_soundboard_tracks_campaign_id
  ON soundboard_tracks (campaign_id)
  WHERE campaign_id IS NOT NULL;

-- ============================================================================
-- Soundboard Presets (saved "scenes" — combinations of tracks with volumes)
-- ============================================================================

CREATE TABLE IF NOT EXISTS soundboard_presets (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  gm_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id   uuid        REFERENCES campaigns(id) ON DELETE SET NULL,
  name          text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  description   text        NOT NULL DEFAULT '',
  tracks        jsonb       NOT NULL DEFAULT '[]'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  -- Cap JSONB payload at 256 KB
  CONSTRAINT soundboard_presets_tracks_size
    CHECK (octet_length(tracks::text) <= 262144)
);

CREATE INDEX IF NOT EXISTS idx_soundboard_presets_gm_id
  ON soundboard_presets (gm_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_soundboard_presets_campaign_id
  ON soundboard_presets (campaign_id);

-- ============================================================================
-- Group Checks (SRD Ch. 2: party rolls together, half+ succeed => success)
-- ============================================================================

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

CREATE INDEX IF NOT EXISTS idx_group_checks_campaign ON group_checks(campaign_id);
CREATE INDEX IF NOT EXISTS idx_group_checks_status ON group_checks(status);

CREATE TABLE IF NOT EXISTS group_check_rolls (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_check_id  uuid NOT NULL REFERENCES group_checks(id) ON DELETE CASCADE,
  character_id    uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  roll_result     jsonb,
  -- Plain column: the original migration used a GENERATED ALWAYS AS
  -- expression with a subquery, which PostgreSQL rejects in generated columns.
  is_success      boolean,
  rolled_at       timestamptz NOT NULL DEFAULT now(),

  -- One roll per user per group check
  CONSTRAINT unique_group_check_roll UNIQUE (group_check_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_group_check_rolls_check ON group_check_rolls(group_check_id);
CREATE INDEX IF NOT EXISTS idx_group_check_rolls_char ON group_check_rolls(character_id);
CREATE INDEX IF NOT EXISTS idx_group_check_rolls_user ON group_check_rolls(user_id);

-- ============================================================================
-- Rules Reading Progress (player + GM tracks per user)
-- ============================================================================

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

-- ============================================================================
-- View for fetching full campaign data with all entities
-- (security_invoker: RLS is evaluated as the querying user, not the owner)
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
-- Schema complete. Run 002_functions.sql next.
-- ============================================================================
