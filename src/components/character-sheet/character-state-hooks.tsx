import { useCallback, useMemo, useState } from 'react';

import type { CharacterNote } from '@/components/character-notes/types';
import type { CompanionState } from '@/components/companion/types';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import {
  type CoreScoresState,
  DEFAULT_CORE_SCORES,
} from '@/components/core-scores';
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
import type { ProgressionState } from '@/components/shared/progression-display.parts';
import { DEFAULT_TRAITS_STATE, type TraitsState } from '@/components/traits';
import { getClassByName, getSubclassByName } from '@/lib/data/classes/lookup';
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
import type { Countdown } from '@/lib/schemas/countdown';
import type { ActiveEffect } from '@/lib/schemas/equipment';
import {
  type AncestrySelection,
  type CommunitySelection,
  getAncestryByName,
  getCommunityByName,
} from '@/lib/schemas/identity';
import {
  DEFAULT_LOADOUT,
  type DomainCardLite,
  type LoadoutSelection,
} from '@/lib/schemas/loadout';
import {
  DEFAULT_QUICK_VIEW_PREFERENCES,
  type NormalizedQuickViewPreferences,
  normalizeQuickViewPreferences,
  type SetQuickView,
} from '@/lib/schemas/quick-view';
import type { Scar } from '@/lib/schemas/session-state';

const sampleCard = (
  name: string,
  domain: string,
  level: number,
  type: string,
  hopeCost?: number
): DomainCardLite => ({
  name,
  domain,
  level,
  type,
  description: `A ${domain.toLowerCase()} ability: ${name.toLowerCase()}.`,
  hopeCost,
  recallCost: type === 'Spell' ? 1 : undefined,
  isActivated: true,
});

const buildClassSelection = (): ClassSelection | null => {
  const gameClass = getClassByName('Wizard');
  const subclass = getSubclassByName('Wizard', 'School of Knowledge');
  if (!gameClass || !subclass) return null;
  return {
    mode: 'standard',
    className: 'Wizard',
    subclassName: 'School of Knowledge',
    domains: [...gameClass.domains],
    isHomebrew: false,
    isCustom: false,
    spellcastTrait:
      'spellcastTrait' in subclass ? subclass.spellcastTrait : undefined,
  };
};

const SAMPLE_IDENTITY: IdentityFormValues = {
  name: 'Eryndor Ashwhisper',
  pronouns: 'he/him',
  calling: 'The Ember Sage',
  description:
    'A wandering scholar seeking ancient fire magic long thought lost to the ages.',
  background:
    'Former apprentice at the Arcane Academy who discovered forbidden texts.',
  descriptionDetails: {},
  connections: [
    {
      prompt: 'Who taught you magic?',
      answer: 'Archmage Theloria, before her disappearance.',
    },
  ],
};

const SAMPLE_ANCESTRY: AncestrySelection = {
  mode: 'standard',
  ancestry: getAncestryByName('Elf')!,
};

const SAMPLE_COMMUNITY: CommunitySelection = {
  mode: 'standard',
  community: getCommunityByName('Loreborne')!,
};

const SAMPLE_PROGRESSION: ProgressionState = {
  currentLevel: 1,
  currentTier: '1',
  tierHistory: {},
};

const SAMPLE_GOLD: Gold = {
  handfuls: 5,
  bags: 2,
  chests: 0,
  coins: 0,
  showCoins: false,
  displayDenomination: 'handfuls',
};

const SAMPLE_THRESHOLDS: ThresholdsSettings = {
  auto: true,
  autoMajor: true,
  values: { major: 5, severe: 11, critical: 22, dsOverride: false, ds: 0 },
  enableCritical: false,
};

const SAMPLE_INVENTORY: InventoryState = {
  maxSlots: 30,
  unlimitedSlots: true,
  unlimitedQuantity: true,
  items: [],
};

const SAMPLE_LOADOUT: LoadoutSelection = {
  ...DEFAULT_LOADOUT,
  mode: 'class-domains',
  classDomains: ['Sage', 'Arcana'],
  activeCards: [
    sampleCard('Firebolt', 'Arcana', 1, 'Spell', 1),
    sampleCard('Shield', 'Codex', 1, 'Ability', 2),
    sampleCard('Magic Missile', 'Arcana', 1, 'Spell', 1),
  ],
  vaultCards: [sampleCard('Counterspell', 'Arcana', 3, 'Spell', 2)],
  creationComplete: true,
};

const SAMPLE_EXPERIENCES: ExperiencesState = {
  items: [
    { id: '1', name: 'Arcane Studies', value: 3 },
    { id: '2', name: 'Combat Training', value: 2 },
  ],
};

const SAMPLE_CONDITIONS: ConditionsState = {
  items: ['Inspired'],
};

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
  const [quickView, setQuickViewState] =
    useState<NormalizedQuickViewPreferences>(DEFAULT_QUICK_VIEW_PREFERENCES);
  const setQuickView = useCallback<SetQuickView>(value => {
    setQuickViewState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      return normalizeQuickViewPreferences(next);
    });
  }, []);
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
