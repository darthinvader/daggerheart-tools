import { z } from 'zod';

import { AdversarySchema } from './adversaries';
import { EnvironmentSchema } from './environments';

/**
 * Domain card for battle tracker (simplified)
 */
const BattleCardSchema = z.object({
  name: z.string(),
  level: z.number(),
  domain: z.string(),
  type: z.string(),
  description: z.string(),
  hopeCost: z.number().optional(),
  recallCost: z.number().optional(),
  stressCost: z.number().optional(),
});

/**
 * Tracked character in a battle (simplified PC representation)
 */
const BattleCharacterSchema = z.object({
  id: z.string(),
  name: z.string(),
  evasion: z.number().nullable(),
  hp: z.object({
    current: z.number(),
    max: z.number(),
  }),
  stress: z.object({
    current: z.number(),
    max: z.number(),
  }),
  conditions: z.record(z.string(), z.boolean()).default({}),
  notes: z.string().default(''),
  // Extended fields for campaign characters
  sourceCharacterId: z.string().optional(),
  className: z.string().optional(),
  subclassName: z.string().optional(),
  loadout: z.array(BattleCardSchema).optional(),
  armorScore: z.number().optional(),
  thresholds: z
    .object({
      major: z.number(),
      severe: z.number(),
      massive: z.number().optional(),
    })
    .optional(),
  /** If true, stats sync from player (read-only for DM) */
  isLinkedCharacter: z.boolean().optional(),
  /** Sent to graveyard — kept for revive, not shown in active roster */
  isDefeated: z.boolean().optional(),

  // Extended identity fields
  ancestry: z.string().optional(),
  community: z.string().optional(),
  pronouns: z.string().optional(),

  // Level & progression
  level: z.number().optional(),
  tier: z.number().optional(),
  proficiency: z.number().optional(),

  // Resources
  hope: z
    .object({
      current: z.number(),
      max: z.number(),
    })
    .optional(),
  armorSlots: z
    .object({
      current: z.number(),
      max: z.number(),
    })
    .optional(),
  gold: z.number().optional(),

  // Experiences
  experiences: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        value: z.number(),
      })
    )
    .optional(),

  // Equipment summary
  primaryWeapon: z.string().optional(),
  secondaryWeapon: z.string().optional(),
  armor: z.string().optional(),

  // Equipment details
  equipment: z
    .object({
      primary: z
        .object({
          name: z.string(),
          damage: z.string(),
          range: z.string(),
          traits: z.array(z.string()).optional(),
          features: z.array(z.string()).optional(),
        })
        .optional(),
      secondary: z
        .object({
          name: z.string(),
          damage: z.string().optional(),
          range: z.string().optional(),
          traits: z.array(z.string()).optional(),
          features: z.array(z.string()).optional(),
        })
        .optional(),
      armor: z
        .object({
          name: z.string(),
          feature: z.string().optional(),
          features: z.array(z.string()).optional(),
          thresholds: z
            .object({
              major: z.number(),
              severe: z.number(),
            })
            .optional(),
        })
        .optional(),
    })
    .optional(),

  // Core scores (6 stats)
  coreScores: z
    .object({
      agility: z.number().optional(),
      strength: z.number().optional(),
      finesse: z.number().optional(),
      instinct: z.number().optional(),
      presence: z.number().optional(),
      knowledge: z.number().optional(),
    })
    .optional(),

  // Traits
  traits: z
    .record(
      z.string(),
      z.object({
        value: z.number(),
        bonus: z.number(),
        marked: z.boolean(),
      })
    )
    .optional(),

  // Inventory
  inventory: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.number(),
        tier: z.string().optional(),
      })
    )
    .optional(),

  // Vault cards
  vaultCards: z.array(BattleCardSchema).optional(),
});

/**
 * Attack override for adversaries
 */
const AdversaryAttackOverrideSchema = z.object({
  name: z.string().optional(),
  modifier: z.union([z.string(), z.number()]).optional(),
  range: z.string().optional(),
  damage: z.string().optional(),
});

/**
 * Thresholds override for adversaries
 */
const AdversaryThresholdsOverrideSchema = z.object({
  major: z.number().nullable().optional(),
  severe: z.number().nullable().optional(),
  massive: z.number().nullable().optional(),
});

/**
 * Feature override for adversaries
 */
const AdversaryFeatureOverrideSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string().optional(),
  description: z.string(),
  isCustom: z.boolean().optional(),
});

/**
 * Tracked adversary in a battle
 */
const BattleAdversarySchema = z.object({
  id: z.string(),
  source: AdversarySchema,
  hp: z.object({
    current: z.number(),
    max: z.number(),
  }),
  stress: z.object({
    current: z.number(),
    max: z.number(),
  }),
  conditions: z.record(z.string(), z.boolean()).default({}),
  notes: z.string().default(''),
  difficultyOverride: z.number().optional(),
  attackOverride: AdversaryAttackOverrideSchema.optional(),
  thresholdsOverride: AdversaryThresholdsOverrideSchema.optional(),
  featuresOverride: z.array(AdversaryFeatureOverrideSchema).optional(),
  lastAttackRoll: z
    .object({
      roll: z.number(),
      total: z.number(),
      modStr: z.string().optional(),
      timestamp: z.number(),
    })
    .optional(),
  lastDamageRoll: z
    .object({
      dice: z.string(),
      rolls: z.array(z.number()),
      total: z.number(),
      timestamp: z.number(),
    })
    .optional(),
  /** Countdown tracker for adversary events */
  countdown: z.number().optional(),
  countdownEnabled: z.boolean().optional(),
  /** SRD loop countdowns reset to this starting value after triggering */
  countdownStart: z.number().optional(),
  countdownLoop: z.boolean().optional(),
  /** Feature/event the countdown belongs to */
  countdownLabel: z.string().optional(),
  /** Advancement clause from the stat block */
  countdownAdvancement: z.string().optional(),
  /** Sent to graveyard — kept for revive */
  isDefeated: z.boolean().optional(),
});

/**
 * Tracked environment feature
 */
const BattleEnvironmentFeatureSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.string().optional(),
  active: z.boolean().default(false),
});

/**
 * Tracked environment in a battle
 */
const BattleEnvironmentSchema = z.object({
  id: z.string(),
  source: EnvironmentSchema,
  notes: z.string().default(''),
  features: z.array(BattleEnvironmentFeatureSchema).default([]),
  countdown: z.number().optional(),
  countdownEnabled: z.boolean().optional(),
  countdownStart: z.number().optional(),
  countdownLoop: z.boolean().optional(),
  countdownLabel: z.string().optional(),
  countdownAdvancement: z.string().optional(),
});

/**
 * Selection reference for spotlight tracking
 */
const BattleSelectionSchema = z.object({
  kind: z.enum(['character', 'adversary', 'environment']),
  id: z.string(),
});

/**
 * Extended spotlight history entry with timestamp and round info
 */
const SpotlightHistoryEntrySchema = z.object({
  selection: BattleSelectionSchema,
  timestamp: z.number(),
  round: z.number().optional(),
  entityName: z.string(),
});

/**
 * Roll history entry for tracking attack/damage rolls
 */
const RollHistoryEntrySchema = z.object({
  id: z.string(),
  type: z.enum(['attack', 'damage']),
  entityId: z.string(),
  entityName: z.string(),
  entityKind: z.enum(['character', 'adversary', 'environment']),
  roll: z.number(),
  total: z.number(),
  dice: z.string(),
  rolls: z.array(z.number()).optional(),
  modifier: z.union([z.string(), z.number()]).optional(),
  isCritical: z.boolean().optional(),
  isFumble: z.boolean().optional(),
  timestamp: z.number(),
  round: z.number().optional(),
});

/**
 * Complete battle state that can be saved/loaded
 */
export const BattleStateSchema = z.object({
  id: z.string(),
  name: z.string().default('Untitled Battle'),
  campaignId: z.string().optional(),
  sessionId: z.string().optional(),
  characters: z.array(BattleCharacterSchema).default([]),
  adversaries: z.array(BattleAdversarySchema).default([]),
  environments: z.array(BattleEnvironmentSchema).default([]),
  spotlight: BattleSelectionSchema.nullable().default(null),
  spotlightHistory: z.array(BattleSelectionSchema).default([]),
  /** Extended spotlight history with timestamps and round numbers */
  spotlightHistoryTimeline: z.array(SpotlightHistoryEntrySchema).default([]),
  /** History of attack and damage rolls during combat */
  rollHistory: z.array(RollHistoryEntrySchema).default([]),
  /** Current combat round number */
  currentRound: z.number().default(1),
  fearPool: z.number().default(0),
  /**
   * Maximum fear pool size. If not set, defaults to 2 * party size.
   * Per Daggerheart rules, fear caps are typically based on party size.
   */
  maxFear: z.number().optional(),
  useMassiveThreshold: z.boolean().default(false),
  notes: z.string().default(''),
  status: z
    .enum(['planning', 'active', 'paused', 'completed'])
    .default('planning'),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

type BattleCharacter = z.infer<typeof BattleCharacterSchema>;
type BattleAdversary = z.infer<typeof BattleAdversarySchema>;
export type BattleEnvironmentFeature = z.infer<
  typeof BattleEnvironmentFeatureSchema
>;
type BattleEnvironment = z.infer<typeof BattleEnvironmentSchema>;
type BattleSelection = z.infer<typeof BattleSelectionSchema>;
type SpotlightHistoryEntry = z.infer<typeof SpotlightHistoryEntrySchema>;
type RollHistoryEntry = z.infer<typeof RollHistoryEntrySchema>;
export type BattleState = z.infer<typeof BattleStateSchema>;
