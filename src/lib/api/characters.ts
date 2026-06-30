import { z } from 'zod';

import { DomainsDraftSchema } from '@/features/characters/domains-storage';
import {
  CHARACTER_DB_OPTIONAL_COLUMNS,
  CHARACTER_DB_WRITE_MAP,
} from '@/lib/api/characters-db-schema';
import { getAuthenticatedUser } from '@/lib/auth';
import {
  getBackendMode,
  getSupabaseMissingColumnError,
  isNetworkFailure,
  isSupabaseNotFoundError,
  setBackendModeLocalOnly,
} from '@/lib/connectivity';
import { getDeviceLabel } from '@/lib/local-characters/device-id';
import { tickHlc } from '@/lib/local-characters/hlc';
import { pushWithSameDeviceRevisionRetry } from '@/lib/local-characters/revision-sync';
import {
  cacheSyncedCharacter,
  deleteLocalCharacter,
  emptyLocalRecyclingBin,
  getLocalEntry,
  listLocalEntries,
  markLocalConflict,
  patchLocalCharacter,
  putLocalCharacter,
  removeLocalEntry,
  restoreLocalCharacter,
  stageLocalConflict,
} from '@/lib/local-characters/storage';
import {
  CharacterSyncConflictError,
  type CharacterSyncMetadata,
} from '@/lib/local-characters/types';
import { BeastformStateSchema } from '@/lib/schemas/beastform';
import {
  ConditionsSchema,
  CustomFeaturesSchema,
  LevelUpEntrySchema,
  parseTableActionsFromStorage,
  ResourcesSchema,
  TableActionsSchema,
  ThresholdsSettingsSchema,
  TraitStateSchema,
} from '@/lib/schemas/character-state';
import { ClassDraftSchema } from '@/lib/schemas/class-selection';
import {
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
  QuickViewPreferencesSchema,
} from '@/lib/schemas/quick-view';
import { supabase } from '@/lib/supabase';

// Schema for ExperiencesState (matches component state format)
const ExperienceItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
});

const ExperiencesStateSchema = z.object({
  items: z.array(ExperienceItemSchema),
});

import {
  ApiEquipmentSchema,
  ApiIdentitySchema,
  ApiInventorySchema,
  CharacterNoteSchema,
  CompanionStateSchema,
  CountdownSchema,
  DowntimeActivitySchema,
  ScarSchema,
  SessionEntrySchema,
} from './schemas';

// Re-export for convenience
export { createDefaultCharacter } from './defaults';

const HybridLogicalClockSchema = z.object({
  wallTime: z.number(),
  logical: z.number(),
  deviceId: z.string(),
});

const CharacterSyncMetadataSchema = z.object({
  hlc: HybridLogicalClockSchema.optional(),
  deviceLabel: z.string().optional(),
  editedAt: z.string().optional(),
});

// Character record schema for API (relaxed validation for empty characters)
const CharacterRecordSchema = z.object({
  id: z.string(),
  userId: z.string().nullable().optional(),
  isNewCharacter: z.boolean().nullish(),
  identity: ApiIdentitySchema,
  classDraft: ClassDraftSchema,
  domains: DomainsDraftSchema,
  equipment: ApiEquipmentSchema,
  inventory: ApiInventorySchema,
  progression: z.object({
    currentLevel: z.number(),
    currentTier: z.string(),
    availablePoints: z.number(),
    spentOptions: z.record(z.string(), z.boolean()),
    tierHistory: z.record(z.string(), z.number()).optional(),
    unlockedSubclassFeatures: z
      .record(z.string(), z.array(z.string()))
      .optional(),
  }),
  resources: ResourcesSchema,
  coreScores: z
    .object({
      evasion: z.number(),
      proficiency: z.number(),
      autoCalculateEvasion: z.boolean().optional(),
    })
    .nullish(),
  traits: z.record(z.string(), TraitStateSchema),
  conditions: ConditionsSchema,
  features: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean()])
  ),
  customFeatures: CustomFeaturesSchema,
  thresholds: ThresholdsSettingsSchema.nullable(),
  leveling: z.array(LevelUpEntrySchema),
  experience: z.number(),
  experiences: ExperiencesStateSchema,
  // Session state fields
  companion: CompanionStateSchema.nullish(),
  companionEnabled: z.boolean().nullish(),
  beastformEnabled: z.boolean().nullish(),
  scars: z.array(ScarSchema).nullish(),
  extraHopeSlots: z.number().nullish(),
  companionHopeFilled: z.boolean().nullish(),
  countdowns: z.array(CountdownSchema).nullish(),
  sessions: z.array(SessionEntrySchema).nullish(),
  currentSessionId: z.string().nullable().optional(),
  notes: z.array(CharacterNoteSchema).nullish(),
  campaignNotes: z.string().nullish(),
  tableActions: TableActionsSchema.nullish(),
  downtimeActivities: z.array(DowntimeActivitySchema).nullish(),
  quickView: QuickViewPreferencesSchema.nullish(),
  beastform: BeastformStateSchema.nullish(),
  deletedAt: z.string().nullable().optional(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  /** Server-side revision for optimistic locking (offline sync). */
  clientRevision: z.number().optional(),
  syncMetadata: CharacterSyncMetadataSchema.nullish(),
});

export type CharacterRecord = z.infer<typeof CharacterRecordSchema>;

// Summary for list view (lighter weight)
export interface CharacterSummary {
  id: string;
  name: string;
  ancestry: string;
  community: string;
  className: string;
  subclass: string;
  level: number;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export function toCharacterSummary(char: CharacterRecord): CharacterSummary {
  return {
    id: char.id,
    name: char.identity.name || 'Unnamed Character',
    ancestry: char.identity.ancestry || '',
    community: char.identity.community || '',
    className: char.classDraft.className || '',
    subclass: char.classDraft.subclassName || '',
    level: char.progression.currentLevel,
    deletedAt: char.deletedAt ?? null,
    createdAt: char.createdAt ?? undefined,
    updatedAt: char.updatedAt ?? undefined,
  };
}

function mapDbRowToCharacter(row: Record<string, unknown>): CharacterRecord {
  if (!row.id) throw new Error('Character row missing required field: id');
  if (!row.identity)
    throw new Error('Character row missing required field: identity');
  if (!row.traits)
    throw new Error('Character row missing required field: traits');
  return {
    id: row.id as string,
    userId: row.user_id as string | null | undefined,
    isNewCharacter: row.is_new_character as boolean,
    identity: row.identity as CharacterRecord['identity'],
    classDraft: row.class_draft as CharacterRecord['classDraft'],
    domains: row.domains as CharacterRecord['domains'],
    equipment: row.equipment as CharacterRecord['equipment'],
    inventory: row.inventory as CharacterRecord['inventory'],
    progression: row.progression as CharacterRecord['progression'],
    resources: row.resources as CharacterRecord['resources'],
    coreScores: row.core_scores as CharacterRecord['coreScores'],
    traits: row.traits as CharacterRecord['traits'],
    conditions: row.conditions as CharacterRecord['conditions'],
    features: row.features as CharacterRecord['features'],
    customFeatures: row.custom_features as CharacterRecord['customFeatures'],
    thresholds: row.thresholds as CharacterRecord['thresholds'],
    leveling: row.leveling as CharacterRecord['leveling'],
    experience: row.experience as number,
    experiences: row.experiences as CharacterRecord['experiences'],
    companion: row.companion as CharacterRecord['companion'],
    companionEnabled: row.companion_enabled as boolean,
    beastformEnabled: (row.beastform_enabled as boolean) ?? false,
    scars: row.scars as CharacterRecord['scars'],
    extraHopeSlots: row.extra_hope_slots as number,
    companionHopeFilled: row.companion_hope_filled as boolean,
    countdowns: row.countdowns as CharacterRecord['countdowns'],
    sessions: row.sessions as CharacterRecord['sessions'],
    currentSessionId: row.current_session_id as string | null,
    notes: row.notes as CharacterRecord['notes'],
    campaignNotes: (row.campaign_notes as string) ?? '',
    tableActions: parseTableActionsFromStorage(row.table_actions),
    downtimeActivities:
      row.downtime_activities as CharacterRecord['downtimeActivities'],
    quickView:
      row.quick_view != null
        ? normalizeQuickViewPreferences(row.quick_view as QuickViewPreferences)
        : undefined,
    beastform: row.beastform as CharacterRecord['beastform'],
    deletedAt: row.deleted_at as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    clientRevision: (row.client_revision as number) ?? 0,
    syncMetadata:
      (row.sync_metadata as CharacterRecord['syncMetadata']) ?? undefined,
  };
}

function buildSyncMetadataForCharacter(
  characterId: string
): CharacterSyncMetadata {
  const previousHlc = getLocalEntry(characterId)?.lastEditedHlc ?? null;
  return {
    hlc: tickHlc(previousHlc),
    deviceLabel: getDeviceLabel(),
    editedAt: new Date().toISOString(),
  };
}

// Helper to convert camelCase CharacterRecord to snake_case for DB

export function mapCharacterToDbRow(
  char: Partial<CharacterRecord>
): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const [camelKey, snakeKey] of Object.entries(CHARACTER_DB_WRITE_MAP)) {
    const value = char[camelKey as keyof CharacterRecord];
    if (value !== undefined) {
      row[snakeKey] = value;
    }
  }
  return row;
}

function omitOptionalCharacterColumns(
  row: Record<string, unknown>,
  column: string
): Record<string, unknown> | null {
  if (!(column in row)) return null;
  if (
    !CHARACTER_DB_OPTIONAL_COLUMNS.includes(
      column as (typeof CHARACTER_DB_OPTIONAL_COLUMNS)[number]
    )
  ) {
    return null;
  }
  const next = { ...row };
  delete next[column];
  return next;
}

function stripMissingOptionalCharacterColumns(
  row: Record<string, unknown>,
  error: unknown
): Record<string, unknown> | null {
  const missing = getSupabaseMissingColumnError(error);
  if (!missing || missing.table !== 'characters') return null;
  return omitOptionalCharacterColumns(row, missing.column);
}

// API Functions

function mergeWithLocalQueue(server: CharacterRecord[]): CharacterRecord[] {
  const byId = new Map(server.map(character => [character.id, character]));
  for (const entry of listLocalEntries()) {
    const { record, status } = entry;
    if (status === 'synced' && byId.has(record.id)) continue;
    if (status === 'pending' || status === 'conflict' || !byId.has(record.id)) {
      byId.set(record.id, record);
    }
  }
  return [...byId.values()].sort((a, b) =>
    (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')
  );
}

export async function fetchCharacterRemote(
  id: string
): Promise<CharacterRecord> {
  const { data, error } = await supabase
    .from('characters')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (isSupabaseNotFoundError(error)) {
      throw new Error(`Character not found: ${id}`);
    }
    throw new Error(`Failed to fetch character ${id}: ${error.message}`);
  }

  return CharacterRecordSchema.parse(mapDbRowToCharacter(data));
}

async function withCharacterDataFallback<T>(
  remote: () => Promise<T>,
  local: () => T
): Promise<T> {
  if (getBackendMode() === 'local-only') {
    return local();
  }
  try {
    return await remote();
  } catch (error) {
    if (isNetworkFailure(error)) {
      setBackendModeLocalOnly();
      return local();
    }
    throw error;
  }
}

export async function fetchAllCharacters(): Promise<CharacterRecord[]> {
  return withCharacterDataFallback(
    async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('characters')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch characters: ${error.message}`);
      }

      const server = (data ?? []).map(row =>
        CharacterRecordSchema.parse(mapDbRowToCharacter(row))
      );
      for (const character of server) {
        const entry = getLocalEntry(character.id);
        if (!entry || entry.status === 'synced') {
          cacheSyncedCharacter(character);
        }
      }
      return mergeWithLocalQueue(server);
    },
    () => listLocalEntries().map(entry => entry.record)
  );
}

export async function fetchCharacter(id: string): Promise<CharacterRecord> {
  const localEntry = getLocalEntry(id);
  if (
    localEntry &&
    (localEntry.status === 'pending' || localEntry.status === 'conflict')
  ) {
    return localEntry.record;
  }

  return withCharacterDataFallback(
    async () => {
      const character = await fetchCharacterRemote(id);
      cacheSyncedCharacter(character);
      return character;
    },
    () => {
      const local = getLocalEntry(id)?.record;
      if (!local) {
        throw new Error(`Character not found locally: ${id}`);
      }
      return local;
    }
  );
}

/** Update with optimistic lock — throws CharacterSyncConflictError on revision mismatch. */
export async function updateCharacterWithRevision(
  id: string,
  updates: Partial<CharacterRecord>,
  expectedRevision: number
): Promise<CharacterRecord> {
  let dbRow = mapCharacterToDbRow({
    ...updates,
    syncMetadata: buildSyncMetadataForCharacter(id),
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error } = await supabase
      .from('characters')
      .update(dbRow)
      .eq('id', id)
      .eq('client_revision', expectedRevision)
      .select()
      .maybeSingle();

    if (!error) {
      if (!data) {
        const server = await fetchCharacterRemote(id);
        throw new CharacterSyncConflictError(
          id,
          server.clientRevision ?? 0,
          expectedRevision
        );
      }
      const result = CharacterRecordSchema.parse(mapDbRowToCharacter(data));
      cacheSyncedCharacter(result);
      return result;
    }

    const stripped = stripMissingOptionalCharacterColumns(dbRow, error);
    if (stripped && attempt === 0) {
      dbRow = stripped;
      continue;
    }

    throw new Error(`Failed to update character ${id}: ${error.message}`);
  }

  throw new Error(`Failed to update character ${id}: unknown error`);
}

export async function createCharacter(
  character: CharacterRecord
): Promise<CharacterRecord> {
  return withCharacterDataFallback(
    async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      let dbRow = mapCharacterToDbRow({
        ...character,
        userId: user?.id ?? null,
        syncMetadata: buildSyncMetadataForCharacter(character.id),
      });

      for (let attempt = 0; attempt < 2; attempt++) {
        const { data, error } = await supabase
          .from('characters')
          .insert(dbRow)
          .select()
          .single();

        if (!error) {
          const created = CharacterRecordSchema.parse(
            mapDbRowToCharacter(data)
          );
          cacheSyncedCharacter(created);
          return created;
        }

        const stripped = stripMissingOptionalCharacterColumns(dbRow, error);
        if (stripped && attempt === 0) {
          dbRow = stripped;
          continue;
        }

        throw new Error(`Failed to create character: ${error.message}`);
      }

      throw new Error('Failed to create character: unknown error');
    },
    () => putLocalCharacter(character)
  );
}

const characterSaveChains = new Map<string, Promise<unknown>>();

/** Clears in-flight save queue — for tests only. */
export function resetCharacterSaveQueueForTests(): void {
  characterSaveChains.clear();
}

function enqueueCharacterSave<T>(
  id: string,
  task: () => Promise<T>
): Promise<T> {
  const previous = characterSaveChains.get(id) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(task);
  characterSaveChains.set(id, next);
  return next.finally(() => {
    if (characterSaveChains.get(id) === next) {
      characterSaveChains.delete(id);
    }
  });
}

async function resolveExpectedRevision(
  id: string,
  entry: ReturnType<typeof getLocalEntry>
): Promise<number> {
  if (entry?.baseRevision !== undefined) {
    return entry.baseRevision;
  }
  const server = await fetchCharacterRemote(id);
  cacheSyncedCharacter(server);
  return server.clientRevision ?? 0;
}

async function attemptOnlineCharacterUpdate(
  id: string,
  updates: Partial<CharacterRecord>
): Promise<CharacterRecord> {
  const entry = getLocalEntry(id);
  const expectedRevision = await resolveExpectedRevision(id, entry);

  return pushWithSameDeviceRevisionRetry(
    id,
    updates,
    expectedRevision,
    () => fetchCharacterRemote(id),
    updateCharacterWithRevision
  );
}

function markCharacterSyncConflict(
  id: string,
  error: CharacterSyncConflictError,
  updates: Partial<CharacterRecord>
): void {
  const existing = getLocalEntry(id);
  if (existing) {
    markLocalConflict(id, error.serverRevision);
    patchLocalCharacter(id, updates, {
      markPending: false,
      status: 'conflict',
      baseRevision: error.serverRevision,
    });
    return;
  }

  void fetchCharacterRemote(id)
    .then(cloudBase => {
      stageLocalConflict(id, error.serverRevision, updates, cloudBase);
    })
    .catch(() => {
      stageLocalConflict(id, error.serverRevision, updates, undefined);
    });
}

export async function updateCharacter(
  id: string,
  updates: Partial<CharacterRecord>
): Promise<CharacterRecord> {
  return withCharacterDataFallback(
    async () =>
      enqueueCharacterSave(id, async () => {
        try {
          return await attemptOnlineCharacterUpdate(id, updates);
        } catch (error) {
          if (error instanceof CharacterSyncConflictError) {
            markCharacterSyncConflict(id, error, updates);
          }
          throw error;
        }
      }),
    () => patchLocalCharacter(id, updates)
  );
}

export async function deleteCharacter(id: string): Promise<void> {
  return withCharacterDataFallback(
    async () => {
      const { error } = await supabase
        .from('characters')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);

      if (error) {
        throw new Error(`Failed to delete character ${id}: ${error.message}`);
      }
      removeLocalEntry(id);
    },
    () => {
      deleteLocalCharacter(id);
    }
  );
}

export async function restoreCharacter(id: string): Promise<void> {
  return withCharacterDataFallback(
    async () => {
      const { error } = await supabase
        .from('characters')
        .update({ deleted_at: null })
        .eq('id', id);

      if (error) {
        throw new Error(`Failed to restore character ${id}: ${error.message}`);
      }
    },
    () => {
      restoreLocalCharacter(id);
    }
  );
}

export async function permanentlyDeleteCharacter(id: string): Promise<void> {
  return withCharacterDataFallback(
    async () => {
      const { error } = await supabase.from('characters').delete().eq('id', id);

      if (error) {
        throw new Error(
          `Failed to permanently delete character ${id}: ${error.message}`
        );
      }
      removeLocalEntry(id);
    },
    () => {
      removeLocalEntry(id);
    }
  );
}

export async function emptyRecyclingBin(): Promise<void> {
  return withCharacterDataFallback(
    async () => {
      const user = await getAuthenticatedUser();

      const { error } = await supabase
        .from('characters')
        .delete()
        .eq('user_id', user.id)
        .not('deleted_at', 'is', null);

      if (error) {
        throw new Error(`Failed to empty recycling bin: ${error.message}`);
      }
    },
    () => {
      emptyLocalRecyclingBin();
    }
  );
}
