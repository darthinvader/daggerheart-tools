import { z } from 'zod';

// Data imports used by core schemas
import {
  LEVEL_PROGRESSION,
  LEVEL_UP_OPTIONS,
} from '../data/core/level-progression';

// =====================================================================================
// Enums and Basic Schemas (from core/enums.ts)
// =====================================================================================

// Per RAW (page 24): The following domains are included in this book:
// Arcana, Blade, Bone, Codex, Grace, Midnight, Sage, Splendor, and Valor
const DomainNameEnum = z.enum([
  'Arcana',
  'Blade',
  'Bone',
  'Codex',
  'Grace',
  'Midnight',
  'Sage',
  'Splendor',
  'Valor',
]);

// Combined list of all known domain names (standard)
export const ALL_KNOWN_DOMAINS = [...DomainNameEnum.options] as const;

export const CharacterTraitEnum = z.enum([
  'Agility',
  'Strength',
  'Finesse',
  'Instinct',
  'Presence',
  'Knowledge',
]);

const WeaponTraitEnum = z.enum([
  'Agility',
  'Strength',
  'Finesse',
  'Instinct',
  'Presence',
  'Knowledge',
  'Spellcast',
]);

const CharacterTierSchema = z.enum(['1', '2-4', '5-7', '8-10']);

const EquipmentFeatureTypeEnum = z.enum([
  'Flexible',
  'Heavy',
  'Very Heavy',
  'Warded',
  'Resilient',
  'Reinforced',
  'Shifting',
  'Quiet',
  'Hopeful',
  'Gilded',
  'Impenetrable',
  'Sharp',
  'Physical',
  'Magic',
  'Painful',
  'Timeslowing',
  'Channeling',
  'Burning',
  'Fortified',
  'Truthseeking',
  'Difficult',
  'Reliable',
  'Brutal',
  'Quick',
  'Paired',
  'Protective',
  'Barrier',
  'Startling',
  'Hooked',
  'Double Duty',
  'Parry',
  'Returning',
  'Deflecting',
  'Charged',
  'Versatile',
  'Sheltering',
  'Doubled Up',
  'Locked On',
]);

// -------------------------------------------------------------------------------------
// Extracted constants/enums for reuse (WHY: enable homebrew by reusing + widening)
// -------------------------------------------------------------------------------------

const FeatureTypeEnum = z.enum(['passive', 'active', 'triggered']);
const SubclassFeatureTypeEnum = z.enum([
  'foundation',
  'specialization',
  'mastery',
]);
const UnlockConditionEnum = z.enum([
  'Starting feature',
  'Take an upgraded subclass card',
  'Automatic at level',
  'Choose from level-up options',
]);
// Standard polyhedral dice; pair with unionWithString to allow more
const RallyDieEnum = z.enum(['d4', 'd6', 'd8', 'd10', 'd12']);

export const ClassNameEnum = z.enum([
  'Bard',
  'Druid',
  'Guardian',
  'Ranger',
  'Rogue',
  'Seraph',
  'Sorcerer',
  'Warrior',
  'Wizard',
]);

const BardSubclassEnum = z.enum(['Troubadour', 'Wordsmith']);
const DruidSubclassEnum = z.enum([
  'Warden of the Elements',
  'Warden of Renewal',
]);
const GuardianSubclassEnum = z.enum(['Stalwart', 'Vengeance']);
const RangerSubclassEnum = z.enum(['Beastbound', 'Wayfinder']);
const RogueSubclassEnum = z.enum(['Nightwalker', 'Syndicate']);
const SeraphSubclassEnum = z.enum(['Divine Wielder', 'Winged Sentinel']);
const SorcererSubclassEnum = z.enum(['Elemental Origin', 'Primal Origin']);
const WarriorSubclassEnum = z.enum(['Call of the Brave', 'Call of the Slayer']);
const WizardSubclassEnum = z.enum(['School of Knowledge', 'School of War']);

const AncestryNameEnum = z.enum([
  'Clank',
  'Drakona',
  'Dwarf',
  'Elf',
  'Faerie',
  'Faun',
  'Firbolg',
  'Fungril',
  'Galapa',
  'Giant',
  'Goblin',
  'Halfling',
  'Human',
  'Infernis',
  'Katari',
  'Orc',
  'Ribbet',
  'Simiah',
  'Mixed',
]);

const CommunityNameEnum = z.enum([
  'Highborne',
  'Loreborne',
  'Orderborne',
  'Ridgeborne',
  'Seaborne',
  'Slyborne',
  'Underborne',
  'Wanderborne',
  'Wildborne',
]);

// -------------------------------------------------------------------------------------
// Shared helpers to reduce duplication
// -------------------------------------------------------------------------------------

export const MetadataSchema = z.record(z.string(), z.unknown()).optional();

export const NameDescriptionSchema = z.object({
  name: z.string(),
  description: z.string(),
});

export const ScoreSchema = z.object({
  current: z.number().int(),
  max: z.number().int(),
});

// Optional feature modifiers (explicit numeric effects to avoid parsing text)
const FeatureTraitModifiersSchema = z.object({
  Agility: z.number().optional(),
  Strength: z.number().optional(),
  Finesse: z.number().optional(),
  Instinct: z.number().optional(),
  Presence: z.number().optional(),
  Knowledge: z.number().optional(),
});

export const FeatureStatModifiersSchema = z.object({
  evasion: z.number().optional(),
  proficiency: z.number().optional(),
  armorScore: z.number().optional(),
  majorThreshold: z.number().optional(),
  severeThreshold: z.number().optional(),
  attackRolls: z.number().optional(),
  spellcastRolls: z.number().optional(),
  traits: FeatureTraitModifiersSchema.optional(),
});

export const unionWithString = <T extends z.ZodTypeAny>(schema: T) =>
  z.union([schema, z.string()]);

export const DomainNameSchema = unionWithString(DomainNameEnum);
const ClassNameSchema = unionWithString(ClassNameEnum);
const CharacterTraitSchema = unionWithString(CharacterTraitEnum);
const AncestryNameSchema = unionWithString(AncestryNameEnum);
const CommunityNameSchema = unionWithString(CommunityNameEnum);
const EquipmentFeatureTypeSchema = unionWithString(EquipmentFeatureTypeEnum);
export const WeaponTraitSchema = unionWithString(WeaponTraitEnum);

// Status conditions that can affect a player character; kept minimal and extensible
const ConditionNameEnum = z.enum([
  'Poisoned',
  'Restrained',
  'Vulnerable',
  'Distracted',
  'Hidden',
]);
const ConditionNameSchema = unionWithString(ConditionNameEnum);

export const SubclassNameSchema = z.union([
  z.union([
    BardSubclassEnum,
    DruidSubclassEnum,
    GuardianSubclassEnum,
    RangerSubclassEnum,
    RogueSubclassEnum,
    SeraphSubclassEnum,
    SorcererSubclassEnum,
    WarriorSubclassEnum,
    WizardSubclassEnum,
  ]),
  z.string(),
]);

// =====================================================================================
// Companion System (from core/companion-system.ts)
// =====================================================================================

const CompanionUpgradeNameEnum = z.enum([
  'Intelligent',
  'Light in the Dark',
  'Creature Comfort',
  'Armored',
  'Vicious',
  'Resilient',
  'Bonded',
  'Aware',
]);

// Schema for the companion upgrade data entries
const CompanionUpgradeSchema = z.object({
  name: CompanionUpgradeNameEnum,
  description: z.string(),
  benefit: z.string(),
});

const CompanionDamageDieSchema = z.enum(['d6', 'd8', 'd10', 'd12']);
const CompanionRangeSchema = z.enum(['Melee', 'Close', 'Far']);

const CompanionExperienceSchema = z.object({
  name: z.string(),
  bonus: z.number().int().min(0).default(2),
});

// Training upgrades - each can be taken multiple times where noted (max 3)
const CompanionTrainingSchema = z.object({
  // Intelligent can be taken up to 3 times (each gives +1 to one experience)
  intelligent: z.number().int().min(0).max(3).default(0),
  // Light in the Dark - additional Hope slot
  lightInTheDark: z.boolean().default(false),
  // Creature Comfort - once per rest hope/stress clear
  creatureComfort: z.boolean().default(false),
  // Armored - can mark armor slot instead of stress
  armored: z.boolean().default(false),
  // Vicious can be taken up to 3 times (each increases die or range)
  vicious: z.number().int().min(0).max(3).default(0),
  // Resilient can be taken up to 3 times (each adds stress slot)
  resilient: z.number().int().min(0).max(3).default(0),
  // Bonded - companion helps on last HP
  bonded: z.boolean().default(false),
  // Aware can be taken up to 3 times (+2 evasion each)
  aware: z.number().int().min(0).max(3).default(0),
});

const RangerCompanionSchema = z.object({
  name: z.string(),
  type: z.string(),
  evasion: z.number().int().min(0).default(10),
  // Experiences - start with 2 at +2 each
  experiences: z.array(CompanionExperienceSchema).default([]),
  // Attack info
  standardAttack: z.string().default(''),
  damageDie: CompanionDamageDieSchema.default('d6'),
  range: CompanionRangeSchema.default('Melee'),
  // Stress slots - base 2, can add more with Resilient
  stressSlots: z.number().int().min(2).default(2),
  // Training upgrades - each field has its own default
  training: CompanionTrainingSchema.optional(),
});

export type CompanionDamageDie = z.infer<typeof CompanionDamageDieSchema>;
export type CompanionRange = z.infer<typeof CompanionRangeSchema>;
export type CompanionExperience = z.infer<typeof CompanionExperienceSchema>;
export type CompanionTraining = z.infer<typeof CompanionTrainingSchema>;
export type RangerCompanion = z.infer<typeof RangerCompanionSchema>;

// =====================================================================================
// Base Schemas (from core/base-schemas.ts)
// =====================================================================================

const FeatureAvailabilitySchema = z.object({
  tier: CharacterTierSchema,
  minLevel: z.number().int().min(1).max(10),
  unlockCondition: z.union([UnlockConditionEnum, z.string()]).optional(),
});

export const BaseFeatureSchema = z.object({
  name: z.string(),
  description: z.string(),
  // Feature type generalized via extracted enum + open union for homebrew
  type: z.union([FeatureTypeEnum, z.string()]).optional(),
  // Tags are free-form to allow broader categorization than equipment traits
  tags: z.array(z.string()).optional(),
  // Explicit modifiers for auto-calculation (avoids parsing description text)
  modifiers: FeatureStatModifiersSchema.optional(),
  availability: FeatureAvailabilitySchema.optional(),
  metadata: MetadataSchema,
});

const SubclassFeatureSchema = BaseFeatureSchema.extend({
  type: z.union([SubclassFeatureTypeEnum, z.string()]),
  level: z.number().int().min(1).max(10).optional(),
  availability: FeatureAvailabilitySchema.optional(),
});

const HopeFeatureSchema = z.object({
  name: z.string(),
  description: z.string(),
  hopeCost: z.number().int().min(1),
});

export const BaseSubclassSchema = z.object({
  name: z.string(),
  description: z.string(),
  spellcastTrait: z
    .union([CharacterTraitEnum, z.literal('Spellcast'), z.never(), z.string()])
    .optional(),
  features: z.array(SubclassFeatureSchema),
  companion: RangerCompanionSchema.optional(),
});

export const BaseClassSchema = z.object({
  name: z.string(),
  description: z.string(),
  // Allow homebrew domain names via open union
  domains: z.array(DomainNameSchema).length(2),
  startingEvasion: z.number().int(),
  startingHitPoints: z.number().int(),
  classItems: z.array(z.string()),
  hopeFeature: HopeFeatureSchema,
  classFeatures: z.array(BaseFeatureSchema),
  backgroundQuestions: z.array(z.string()),
  connections: z.array(z.string()),
});

type DomainName = z.infer<typeof DomainNameEnum>;
type CharacterTrait = z.infer<typeof CharacterTraitEnum>;
type WeaponTrait = z.infer<typeof WeaponTraitEnum>;
type ConditionName = z.infer<typeof ConditionNameSchema>;
export type CharacterTier = z.infer<typeof CharacterTierSchema>;
type FeatureTraitModifiers = z.infer<typeof FeatureTraitModifiersSchema>;
export type FeatureStatModifiers = z.infer<typeof FeatureStatModifiersSchema>;
export type BaseFeature = z.infer<typeof BaseFeatureSchema>;
type ClassFeature = BaseFeature;
export type SubclassFeature = z.infer<typeof SubclassFeatureSchema>;
type HopeFeature = z.infer<typeof HopeFeatureSchema>;
type BaseSubclass = z.infer<typeof BaseSubclassSchema>;
type BaseClass = z.infer<typeof BaseClassSchema>;

// =====================================================================================
// Level Progression (from core/level-progression.ts)
// =====================================================================================

const LevelUpOptionSchema = z.object({
  cost: z.number().int().min(1),
  maxSelections: z.number().int().min(1),
});

const TierLevelUpOptionsSchema = z.record(z.string(), LevelUpOptionSchema);

export const LevelUpPointSystemSchema = z.object({
  POINTS_PER_LEVEL: z.literal(2),
  TIER_2: TierLevelUpOptionsSchema,
  TIER_3: TierLevelUpOptionsSchema,
  TIER_4: TierLevelUpOptionsSchema,
});

const CharacterProgressionSchema = z.object({
  currentLevel: z.number().int().min(1).max(10),
  currentTier: CharacterTierSchema,
  availablePoints: z.number().int().min(0),
  spentOptions: z.record(z.string(), z.number().int().min(0)),
});

type LevelUpOption = z.infer<typeof LevelUpOptionSchema>;
type TierLevelUpOptions = z.infer<typeof TierLevelUpOptionsSchema>;
type LevelUpPointSystem = z.infer<typeof LevelUpPointSystemSchema>;
type CharacterProgression = z.infer<typeof CharacterProgressionSchema>;

export function getTierForLevel(level: number) {
  if (level <= 1) return '1' as const;
  if (level <= 4) return '2-4' as const;
  if (level <= 7) return '5-7' as const;
  return '8-10' as const;
}

export { LEVEL_PROGRESSION, LEVEL_UP_OPTIONS };
