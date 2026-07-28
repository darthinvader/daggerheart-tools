/**
 * Characters table ↔ API field mapping.
 * Keep in sync with supabase/migrations/* (characters table).
 */

/** camelCase CharacterRecord keys → snake_case Postgres columns (writable). */
export const CHARACTER_DB_WRITE_MAP = {
  id: 'id',
  userId: 'user_id',
  isNewCharacter: 'is_new_character',
  identity: 'identity',
  classDraft: 'class_draft',
  domains: 'domains',
  equipment: 'equipment',
  inventory: 'inventory',
  progression: 'progression',
  resources: 'resources',
  coreScores: 'core_scores',
  traits: 'traits',
  conditions: 'conditions',
  features: 'features',
  customFeatures: 'custom_features',
  thresholds: 'thresholds',
  leveling: 'leveling',
  experience: 'experience',
  experiences: 'experiences',
  companion: 'companion',
  companionEnabled: 'companion_enabled',
  beastformEnabled: 'beastform_enabled',
  scars: 'scars',
  extraHopeSlots: 'extra_hope_slots',
  companionHopeFilled: 'companion_hope_filled',
  countdowns: 'countdowns',
  sessions: 'sessions',
  currentSessionId: 'current_session_id',
  notes: 'notes',
  campaignNotes: 'campaign_notes',
  tableActions: 'table_actions',
  downtimeActivities: 'downtime_activities',
  quickView: 'quick_view',
  beastform: 'beastform',
  deletedAt: 'deleted_at',
  syncMetadata: 'sync_metadata',
} as const;

export type CharacterDbWriteColumn =
  (typeof CHARACTER_DB_WRITE_MAP)[keyof typeof CHARACTER_DB_WRITE_MAP];

/**
 * Columns added in later migrations — safe to omit when remote DB is behind.
 * Consolidated schema: sync_metadata ships in 001_schema.sql.
 */
export const CHARACTER_DB_OPTIONAL_COLUMNS = [
  'sync_metadata',
] as const satisfies readonly CharacterDbWriteColumn[];

/** Migration file that introduces each optional column (for diagnostics). */
export const CHARACTER_DB_OPTIONAL_COLUMN_MIGRATIONS: Record<
  (typeof CHARACTER_DB_OPTIONAL_COLUMNS)[number],
  string
> = {
  sync_metadata: '001_schema.sql',
};

export const CHARACTER_DB_WRITE_COLUMNS = Object.values(
  CHARACTER_DB_WRITE_MAP
) as CharacterDbWriteColumn[];

/** Server-managed columns (not sent on write). */
export const CHARACTER_DB_SERVER_COLUMNS = [
  'client_revision',
  'created_at',
  'updated_at',
] as const;
