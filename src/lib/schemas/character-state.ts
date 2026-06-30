import { z } from 'zod';

import { generateId } from '@/lib/utils';

import {
  CharacterTraitEnum,
  FeatureStatModifiersSchema,
  ScoreSchema,
} from './core';

// Armor score allows 0 for max (unarmored)
const ArmorScoreSchema = z.object({
  current: z.number().int().min(0),
  max: z.number().int().min(0),
});

// Condition item (status effect)
const ConditionItemSchema = z.object({
  name: z.string().min(1).max(40),
  description: z.string().optional(),
});
export const ConditionsSchema = z.array(ConditionItemSchema);

// Custom condition definition (extended styling for user-created conditions)
export const CONDITION_PRESET_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#a855f7', // purple
  '#ec4899', // pink
] as const;

export const CONDITION_PRESET_ICONS = [
  'Shield',
  'Heart',
  'Eye',
  'Skull',
  'Flame',
  'Snowflake',
  'Zap',
  'Sun',
  'Moon',
  'CloudRain',
  'Wind',
  'Target',
  'AlertTriangle',
  'Ban',
  'Clock',
  'Star',
] as const;

const CustomConditionDefinitionSchema = z.object({
  description: z.string().max(200).optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export type CustomConditionDefinition = z.infer<
  typeof CustomConditionDefinitionSchema
>;

// Gold currency
const GoldDenominationEnum = z.enum(['coins', 'handfuls', 'bags', 'chests']);
const GoldSchema = z.object({
  handfuls: z.number().int().min(0).default(0),
  bags: z.number().int().min(0).default(0),
  chests: z.number().int().min(0).default(0),
  coins: z.number().int().min(0).default(0),
  showCoins: z.boolean().default(false),
  displayDenomination: GoldDenominationEnum.default('handfuls'),
});

// Resources (hp, stress, hope, etc.)
export const ResourcesSchema = z.object({
  hp: ScoreSchema.default({ current: 10, max: 10 }),
  stress: ScoreSchema.default({ current: 0, max: 6 }),
  evasion: z.number().int().min(0).default(10),
  hope: ScoreSchema.default({ current: 2, max: 6 }),
  proficiency: z.number().int().min(1).default(1),
  armorScore: ArmorScoreSchema.default({ current: 0, max: 0 }),
  gold: GoldSchema.default({
    handfuls: 0,
    bags: 0,
    chests: 0,
    coins: 0,
    showCoins: false,
    displayDenomination: 'handfuls',
  }),
  // Auto-calculation flags for class/equipment derived values
  autoCalculateHp: z.boolean().default(true),
  autoCalculateEvasion: z.boolean().default(true),
  autoCalculateArmorScore: z.boolean().default(true),
  autoCalculateThresholds: z.boolean().default(true),
  autoCalculateHopeMax: z.boolean().default(true),
});

// Trait state (used by both store and PlayerCharacter)
export const TraitStateSchema = z.object({
  value: z.number().int().default(0),
  bonus: z.number().int().default(0),
  marked: z.boolean().default(false),
});
const TraitsSchema = z.record(z.string(), TraitStateSchema);
const CharacterTraitsSchema = z.record(CharacterTraitEnum, TraitStateSchema);

// Experience entry
const ExperienceEntrySchema = z.object({
  name: z.string().min(1),
  trait: z.string().optional(),
  bonus: z.number().int().min(1).default(2),
  notes: z.string().optional(),
  // Optional explicit modifiers for auto-calculation
  modifiers: FeatureStatModifiersSchema.optional(),
});
const ExperiencesSchema = z.array(ExperienceEntrySchema);

// Custom feature
const CustomFeatureSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  type: z.string().optional(),
  tags: z.array(z.string()).optional(),
  level: z.number().int().min(1).max(10).default(1),
  tier: z
    .union([
      z.literal('1'),
      z.literal('2-4'),
      z.literal('5-7'),
      z.literal('8-10'),
    ])
    .optional(),
  unlockCondition: z.string().optional(),
});
export const CustomFeaturesSchema = z.array(CustomFeatureSchema);

/** Player-defined one-tap table shortcuts (SRD GameActions stay fixed in Combat). */
const TableActionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(40),
  description: z.string().max(200).optional(),
  /** Optional resource spend hint shown on the button */
  costHint: z.string().max(40).optional(),
  /** Hope change applied on tap (negative = spend) */
  hopeDelta: z.number().int().optional(),
  /** Stress change applied on tap (negative = clear); overflow applies to HP */
  stressDelta: z.number().int().optional(),
});
export const TableActionsSchema = z.array(TableActionSchema);

const TABLE_ACTION_DRAFT_LABEL = 'New shortcut';

/** Draft row for the actions studio — always passes TableActionSchema. */
export function createTableActionDraft(): TableAction {
  return {
    id: generateId(),
    label: TABLE_ACTION_DRAFT_LABEL,
    description: '',
  };
}

/** Drop invalid rows from persisted character data. */
export function parseTableActionsFromStorage(raw: unknown): TableAction[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap(item => {
    const parsed = TableActionSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

/** Only persist shortcuts with a non-empty label. */
export function persistableTableActions(
  actions: TableAction[] | null | undefined
): TableAction[] {
  return (actions ?? []).filter(action => action.label.trim().length > 0);
}

// Thresholds settings
export const ThresholdsSettingsSchema = z.object({
  auto: z.boolean().default(true),
  autoMajor: z.boolean().default(true),
  values: z
    .object({
      major: z.number().int().min(0),
      severe: z.number().int().min(0),
      critical: z.number().int().min(0).default(0),
      dsOverride: z.boolean().default(false),
      ds: z.number().int().min(0).default(0),
    })
    .refine(v => v.severe >= v.major, {
      message: 'Severe threshold must be >= Major',
    }),
  enableCritical: z.boolean().default(false),
});

// Background (freeform text or Q&A pairs)
const BackgroundQAPairSchema = z.object({
  question: z.string(),
  answer: z.string(),
});
const BackgroundSchema = z.union([z.string(), z.array(BackgroundQAPairSchema)]);

// Physical description details
const DescriptionDetailsSchema = z.object({
  eyes: z.string().optional(),
  hair: z.string().optional(),
  skin: z.string().optional(),
  body: z.string().optional(),
  clothing: z.string().optional(),
  mannerisms: z.string().optional(),
  other: z.string().optional(),
});

// Connection (Q&A with optional player reference)
const ConnectionSchema = z.object({
  prompt: z.string(),
  answer: z.string(),
  withPlayer: z
    .object({ id: z.string().optional(), name: z.string().optional() })
    .optional(),
});

// Level-up history entry
export const LevelUpEntrySchema = z.object({
  level: z.number().int().min(1).max(10),
  selections: z.record(z.string(), z.number().int().min(0)).default({}),
  notes: z.string().optional(),
});

// Inferred TypeScript types
type Score = z.infer<typeof ScoreSchema>;
type ArmorScore = z.infer<typeof ArmorScoreSchema>;
type ConditionItem = z.infer<typeof ConditionItemSchema>;
type ConditionsDraft = z.infer<typeof ConditionsSchema>;
export type Gold = z.infer<typeof GoldSchema>;
type ResourcesDraft = z.infer<typeof ResourcesSchema>;
type TraitState = z.infer<typeof TraitStateSchema>;
export type TraitsDraft = z.infer<typeof TraitsSchema>;
type ExperienceDraft = z.infer<typeof ExperienceEntrySchema>;
type ExperiencesDraft = z.infer<typeof ExperiencesSchema>;
export type CustomFeature = z.infer<typeof CustomFeatureSchema>;
type CustomFeatures = z.infer<typeof CustomFeaturesSchema>;
export type TableAction = z.infer<typeof TableActionSchema>;
type TableActions = z.infer<typeof TableActionsSchema>;
export type ThresholdsSettings = z.infer<typeof ThresholdsSettingsSchema>;
export type BackgroundQAPair = z.infer<typeof BackgroundQAPairSchema>;
type Background = z.infer<typeof BackgroundSchema>;
export type DescriptionDetails = z.infer<typeof DescriptionDetailsSchema>;
export type Connection = z.infer<typeof ConnectionSchema>;
export type LevelUpEntry = z.infer<typeof LevelUpEntrySchema>;

// Identity Form Schema (for editing character identity)
const IdentityFormValuesSchema = z.object({
  name: z.string(),
  pronouns: z.string(),
  calling: z.string(),
  description: z.string(),
  background: z.string(),
  /** Class background questions (SRD) as structured Q&A */
  backgroundAnswers: z.array(BackgroundQAPairSchema).optional(),
  /** Narrative starting item chosen from the class list */
  classStartingItem: z.string().optional(),
  descriptionDetails: DescriptionDetailsSchema,
  connections: z.array(ConnectionSchema),
});

export type IdentityFormValues = z.infer<typeof IdentityFormValuesSchema>;

// Default values
export const DEFAULT_DESCRIPTION_DETAILS: DescriptionDetails = {
  eyes: '',
  hair: '',
  skin: '',
  body: '',
  clothing: '',
  mannerisms: '',
  other: '',
};

export const DEFAULT_IDENTITY_FORM_VALUES: IdentityFormValues = {
  name: '',
  pronouns: '',
  calling: '',
  description: '',
  background: '',
  backgroundAnswers: [],
  classStartingItem: '',
  descriptionDetails: DEFAULT_DESCRIPTION_DETAILS,
  connections: [],
};

const DEFAULT_RESOURCES: ResourcesDraft = {
  hp: { current: 10, max: 10 },
  stress: { current: 0, max: 6 },
  evasion: 10,
  hope: { current: 2, max: 6 },
  proficiency: 1,
  armorScore: { current: 0, max: 0 },
  gold: {
    handfuls: 1,
    bags: 0,
    chests: 0,
    coins: 0,
    showCoins: false,
    displayDenomination: 'handfuls',
  },
  autoCalculateHp: true,
  autoCalculateEvasion: true,
  autoCalculateArmorScore: true,
  autoCalculateThresholds: true,
  autoCalculateHopeMax: true,
};

export const DEFAULT_TRAITS: TraitsDraft = {
  Agility: { value: 0, bonus: 0, marked: false },
  Strength: { value: 0, bonus: 0, marked: false },
  Finesse: { value: 0, bonus: 0, marked: false },
  Instinct: { value: 0, bonus: 0, marked: false },
  Presence: { value: 0, bonus: 0, marked: false },
  Knowledge: { value: 0, bonus: 0, marked: false },
};
