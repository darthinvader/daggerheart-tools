import { z } from 'zod';

import { DomainsDraftSchema } from '@/features/characters/domains-storage';
import { BeastformStateSchema } from '@/lib/schemas/beastform';
import {
  ConditionsSchema,
  CustomFeaturesSchema,
  LevelUpEntrySchema,
  ResourcesSchema,
  TableActionsSchema,
  ThresholdsSettingsSchema,
  TraitStateSchema,
} from '@/lib/schemas/character-state';
import { ClassDraftSchema } from '@/lib/schemas/class-selection';
import { QuickViewPreferencesSchema } from '@/lib/schemas/quick-view';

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

// Schema for ExperiencesState (matches component state format)
const ExperienceItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
});

const ExperiencesStateSchema = z.object({
  items: z.array(ExperienceItemSchema),
});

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
export const CharacterRecordSchema = z.object({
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
