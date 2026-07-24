import type { ConditionsState } from '@/components/conditions/conditions-display';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { Environment } from '@/lib/schemas/environments';

type TrackerKind = 'character' | 'adversary' | 'environment';

/** Domain card summary for battle tracker display */
export type BattleCard = {
  name: string;
  level: number;
  domain: string;
  type: string;
  description: string;
  hopeCost?: number;
  recallCost?: number;
  stressCost?: number;
};

export type CharacterTracker = {
  id: string;
  kind: 'character';
  name: string;
  evasion: number | null;
  hp: { current: number; max: number };
  stress: { current: number; max: number };
  conditions: ConditionsState;
  notes: string;
  /** ID of the source character if added from campaign */
  sourceCharacterId?: string;
  className?: string;
  subclassName?: string;
  loadout?: BattleCard[];
  armorScore?: number;
  thresholds?: {
    major: number;
    severe: number;
    massive?: number;
  };
  useMassiveThreshold?: boolean;
  /**
   * If true, this character is linked to a player's live character.
   * Stats are read-only (HP, stress, conditions sync from player).
   * DM can only edit notes.
   */
  isLinkedCharacter?: boolean;

  ancestry?: string;
  community?: string;
  pronouns?: string;

  level?: number;
  tier?: number;
  proficiency?: number;

  hope?: { current: number; max: number };
  armorSlots?: { current: number; max: number };
  gold?: number;

  experiences?: Array<{ id: string; name: string; value: number }>;

  primaryWeapon?: string;
  secondaryWeapon?: string;
  armor?: string;

  equipment?: {
    primary?: {
      name: string;
      damage: string;
      range: string;
      traits?: string[];
      features?: string[];
    };
    secondary?: {
      name: string;
      damage?: string;
      range?: string;
      traits?: string[];
      features?: string[];
    };
    armor?: {
      name: string;
      feature?: string;
      features?: string[];
      thresholds?: { major: number; severe: number };
    };
  };

  coreScores?: {
    agility?: number;
    strength?: number;
    finesse?: number;
    instinct?: number;
    presence?: number;
    knowledge?: number;
  };

  traits?: Record<string, { value: number; bonus: number; marked: boolean }>;

  inventory?: Array<{
    name: string;
    quantity: number;
    tier?: string;
    description?: string;
    category?: string;
    features?: Array<{ name: string; description: string }>;
  }>;

  vaultCards?: BattleCard[];
  /** In graveyard — removed from active roster but kept for revive */
  isDefeated?: boolean;
};

type AdversaryAttackOverride = {
  name?: string;
  modifier?: string | number;
  range?: string;
  damage?: string;
};

type AdversaryThresholdsOverride = {
  major?: number | null;
  severe?: number | null;
  massive?: number | null;
};

export type AdversaryFeatureOverride = {
  id: string;
  name: string;
  type?: string;
  description: string;
  isCustom?: boolean;
};

export type AdversaryTracker = {
  id: string;
  kind: 'adversary';
  source: Adversary;
  hp: { current: number; max: number };
  stress: { current: number; max: number };
  conditions: ConditionsState;
  notes: string;
  difficultyOverride?: number;
  attackOverride?: AdversaryAttackOverride;
  thresholdsOverride?: AdversaryThresholdsOverride;
  featuresOverride?: AdversaryFeatureOverride[];
  lastAttackRoll?: { roll: number; total: number; timestamp: number };
  lastDamageRoll?: {
    dice: string;
    rolls: number[];
    total: number;
    timestamp: number;
  };
  countdown?: number;
  countdownEnabled?: boolean;
  /** Starting value the countdown resets to (SRD loop countdowns). */
  countdownStart?: number;
  /** SRD "Loop" — resets to `countdownStart` after triggering. */
  countdownLoop?: boolean;
  /** Name of the feature/event the countdown belongs to. */
  countdownLabel?: string;
  /** Advancement clause from the stat block ("ticks down when a PC attacks"). */
  countdownAdvancement?: string;
  hasActedThisRound?: boolean;
  /** In graveyard — removed from active roster but kept for revive */
  isDefeated?: boolean;
};

type EnvironmentFeatureEntry = {
  id: string;
  name: string;
  description: string;
  type?: string;
  active: boolean;
};

export type EnvironmentTracker = {
  id: string;
  kind: 'environment';
  source: Environment;
  notes: string;
  features: EnvironmentFeatureEntry[];
  countdown?: number;
  countdownEnabled?: boolean;
  /** Starting value the countdown resets to (SRD loop countdowns). */
  countdownStart?: number;
  /** SRD "Loop" — resets to `countdownStart` after triggering. */
  countdownLoop?: boolean;
  /** Name of the feature/event the countdown belongs to. */
  countdownLabel?: string;
  /** Advancement clause from the stat block ("ticks down when a PC attacks"). */
  countdownAdvancement?: string;
};

export type TrackerItem =
  | CharacterTracker
  | AdversaryTracker
  | EnvironmentTracker;

export type TrackerSelection = {
  kind: TrackerKind;
  id: string;
};

export type SpotlightHistoryEntry = {
  selection: TrackerSelection;
  timestamp: number;
  round?: number;
  entityName: string;
};

export type RollHistoryEntry = {
  id: string;
  type: 'attack' | 'damage';
  entityId: string;
  entityName: string;
  entityKind: TrackerKind;
  roll: number;
  total: number;
  dice: string;
  rolls?: number[];
  modifier?: string | number;
  isCritical?: boolean;
  isFumble?: boolean;
  timestamp: number;
  round?: number;
};

export type NewCharacterDraft = {
  name: string;
  evasion: string;
  hpMax: string;
  stressMax: string;
};
