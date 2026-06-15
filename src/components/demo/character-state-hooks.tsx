import { useMemo, useState } from 'react';

import type { AncestrySelection } from '@/components/ancestry-selector';
import type { CharacterNote } from '@/components/character-notes/types';
import type { CompanionState } from '@/components/companion';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import {
  type CoreScoresState,
  DEFAULT_CORE_SCORES,
} from '@/components/core-scores';
import type { Countdown } from '@/components/countdown-tracker/types';
import type { DeathMoveState } from '@/components/death-move';
import type { DowntimeActivity } from '@/components/downtime-moves';
import {
  DEFAULT_EQUIPMENT_STATE,
  type EquipmentState,
} from '@/components/equipment';
import type { ExperiencesState } from '@/components/experiences';
import type { InventoryState } from '@/components/inventory';
import type {
  DEFAULT_RESOURCES_STATE,
  ResourcesState,
} from '@/components/resources';
import type { RestState } from '@/components/rest';
import type { SessionEntry } from '@/components/session-tracker/types';
import type { ProgressionState } from '@/components/shared/progression-display';
import { DEFAULT_TRAITS_STATE, type TraitsState } from '@/components/traits';
import {
  type BeastformState,
  DEFAULT_BEASTFORM_STATE,
} from '@/lib/schemas/beastform';
import type { CardUsageMap } from '@/lib/schemas/card-state';
import type {
  CustomFeature,
  Gold,
  IdentityFormValues,
  LevelUpEntry,
  ThresholdsSettings,
} from '@/lib/schemas/character-state';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type { ActiveEffect } from '@/lib/schemas/equipment';
import type { CommunitySelection } from '@/lib/schemas/identity';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import {
  DEFAULT_QUICK_VIEW_PREFERENCES,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';
import type { Scar } from '@/lib/schemas/session-state';

import {
  buildClassSelection,
  SAMPLE_ANCESTRY,
  SAMPLE_COMMUNITY,
  SAMPLE_CONDITIONS,
  SAMPLE_EXPERIENCES,
  SAMPLE_GOLD,
  SAMPLE_IDENTITY,
  SAMPLE_INVENTORY,
  SAMPLE_LOADOUT,
  SAMPLE_PROGRESSION,
  SAMPLE_THRESHOLDS,
} from './sample-data';

export interface CharacterSheetState {
  identity: IdentityFormValues;
  ancestry: AncestrySelection;
  community: CommunitySelection;
  classSelection: ClassSelection | null;
  progression: ProgressionState;
  gold: Gold;
  thresholds: ThresholdsSettings;
  equipment: EquipmentState;
  inventory: InventoryState;
  loadout: LoadoutSelection;
  experiences: ExperiencesState;
  conditions: ConditionsState;
  traits: TraitsState;
  coreScores: CoreScoresState;
  resources: ResourcesState;
  unlockedSubclassFeatures: Record<string, string[]>;
  customFeatures: CustomFeature[];
  leveling: LevelUpEntry[];
  scars: Scar[];
  deathState: DeathMoveState;
  companion: CompanionState | undefined;
  companionEnabled: boolean;
  beastformEnabled: boolean;
  notes: CharacterNote[];
  campaignNotes: string;
  tableActions: import('@/lib/schemas/character-state').TableAction[];
  restState: RestState;
  countdowns: Countdown[];
  downtimeActivities: DowntimeActivity[];
  sessions: SessionEntry[];
  currentSessionId: string | null;
  quickView: QuickViewPreferences;
  activeEffects: ActiveEffect[];
  beastform: BeastformState;
}

export function useCharacterState(
  defaultResources: typeof DEFAULT_RESOURCES_STATE
) {
  const [identity, setIdentity] = useState<IdentityFormValues>(SAMPLE_IDENTITY);
  const [ancestry, setAncestry] = useState<AncestrySelection>(SAMPLE_ANCESTRY);
  const [community, setCommunity] =
    useState<CommunitySelection>(SAMPLE_COMMUNITY);
  const [classSelection, setClassSelection] = useState<ClassSelection | null>(
    buildClassSelection
  );
  const [progression, setProgression] =
    useState<ProgressionState>(SAMPLE_PROGRESSION);
  const [gold, setGold] = useState<Gold>(SAMPLE_GOLD);
  const [thresholds, setThresholds] =
    useState<ThresholdsSettings>(SAMPLE_THRESHOLDS);
  const [equipment, setEquipment] = useState<EquipmentState>(
    DEFAULT_EQUIPMENT_STATE
  );
  const [inventory, setInventory] = useState<InventoryState>(SAMPLE_INVENTORY);
  const [loadout, setLoadout] = useState<LoadoutSelection>(SAMPLE_LOADOUT);
  const [experiences, setExperiences] =
    useState<ExperiencesState>(SAMPLE_EXPERIENCES);
  const [conditions, setConditions] =
    useState<ConditionsState>(SAMPLE_CONDITIONS);
  const [traits, setTraits] = useState<TraitsState>(DEFAULT_TRAITS_STATE);
  const [coreScores, setCoreScores] =
    useState<CoreScoresState>(DEFAULT_CORE_SCORES);
  const [resources, setResources] = useState<ResourcesState>(defaultResources);
  const [unlockedSubclassFeatures, setUnlockedSubclassFeatures] = useState<
    Record<string, string[]>
  >({});
  const [customFeatures, setCustomFeatures] = useState<CustomFeature[]>([]);
  const [leveling, setLeveling] = useState<LevelUpEntry[]>([]);

  // Memoize so consumers only re-render when a state value actually changes.
  // Individual useState setters are referentially stable and omitted from deps.
  return useMemo(
    () => ({
      identity,
      setIdentity,
      ancestry,
      setAncestry,
      community,
      setCommunity,
      classSelection,
      setClassSelection,
      progression,
      setProgression,
      gold,
      setGold,
      thresholds,
      setThresholds,
      equipment,
      setEquipment,
      inventory,
      setInventory,
      loadout,
      setLoadout,
      experiences,
      setExperiences,
      conditions,
      setConditions,
      traits,
      setTraits,
      coreScores,
      setCoreScores,
      resources,
      setResources,
      unlockedSubclassFeatures,
      setUnlockedSubclassFeatures,
      customFeatures,
      setCustomFeatures,
      leveling,
      setLeveling,
    }),
    [
      identity,
      ancestry,
      community,
      classSelection,
      progression,
      gold,
      thresholds,
      equipment,
      inventory,
      loadout,
      experiences,
      conditions,
      traits,
      coreScores,
      resources,
      unlockedSubclassFeatures,
      customFeatures,
      leveling,
    ]
  );
}

/** Death & scar-related session state. */
function useDeathAndScarState() {
  const [scars, setScars] = useState<Scar[]>([]);
  const [deathState, setDeathState] = useState<DeathMoveState>({
    isUnconscious: false,
    deathMovePending: false,
    isDead: false,
    lastDeathMoveResult: undefined,
  });
  return useMemo(
    () => ({ scars, setScars, deathState, setDeathState }),
    [scars, deathState]
  );
}

/** Companion-related session state. */
function useCompanionSessionState() {
  const [companion, setCompanion] = useState<CompanionState | undefined>(
    undefined
  );
  const [companionEnabled, setCompanionEnabled] = useState(false);
  const [companionHopeFilled, setCompanionHopeFilled] = useState(false);
  return useMemo(
    () => ({
      companion,
      setCompanion,
      companionEnabled,
      setCompanionEnabled,
      companionHopeFilled,
      setCompanionHopeFilled,
    }),
    [companion, companionEnabled, companionHopeFilled]
  );
}

/** Session tracking: notes, rest, countdowns, downtime, entries. */
function useSessionTrackingState() {
  const [notes, setNotes] = useState<CharacterNote[]>([]);
  const [campaignNotes, setCampaignNotes] = useState('');
  const [tableActions, setTableActions] = useState<
    import('@/lib/schemas/character-state').TableAction[]
  >([]);
  const [restState, setRestState] = useState<RestState>({
    lastShortRest: null,
    lastLongRest: null,
    shortRestsToday: 0,
  });
  const [countdowns, setCountdowns] = useState<Countdown[]>([]);
  const [downtimeActivities, setDowntimeActivities] = useState<
    DowntimeActivity[]
  >([]);
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  return useMemo(
    () => ({
      notes,
      setNotes,
      campaignNotes,
      setCampaignNotes,
      tableActions,
      setTableActions,
      restState,
      setRestState,
      countdowns,
      setCountdowns,
      downtimeActivities,
      setDowntimeActivities,
      sessions,
      setSessions,
      currentSessionId,
      setCurrentSessionId,
    }),
    [
      notes,
      campaignNotes,
      tableActions,
      restState,
      countdowns,
      downtimeActivities,
      sessions,
      currentSessionId,
    ]
  );
}

export function useSessionState() {
  const deathAndScars = useDeathAndScarState();
  const companionState = useCompanionSessionState();
  const tracking = useSessionTrackingState();

  const [extraHopeSlots, setExtraHopeSlots] = useState(0);
  const [beastformEnabled, setBeastformEnabled] = useState(false);
  const [quickView, setQuickView] = useState<QuickViewPreferences>(
    DEFAULT_QUICK_VIEW_PREFERENCES
  );
  const [activeEffects, setActiveEffects] = useState<ActiveEffect[]>([]);
  const [cardUsage, setCardUsage] = useState<CardUsageMap>({});
  const [beastform, setBeastform] = useState<BeastformState>(
    DEFAULT_BEASTFORM_STATE
  );

  return useMemo(
    () => ({
      ...deathAndScars,
      ...companionState,
      ...tracking,
      extraHopeSlots,
      setExtraHopeSlots,
      beastformEnabled,
      setBeastformEnabled,
      quickView,
      setQuickView,
      activeEffects,
      setActiveEffects,
      cardUsage,
      setCardUsage,
      beastform,
      setBeastform,
    }),
    [
      deathAndScars,
      companionState,
      tracking,
      extraHopeSlots,
      beastformEnabled,
      quickView,
      activeEffects,
      cardUsage,
      beastform,
    ]
  );
}
