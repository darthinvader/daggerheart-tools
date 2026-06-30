import type {
  useCharacterState,
  useSessionState,
} from '@/components/character-sheet/character-state-hooks';
import type { ExperiencesState } from '@/components/experiences';
import type { HopeWithScarsState } from '@/components/scars/hope-with-scars-display';
import type { SessionEntry } from '@/components/session-tracker/types';
import type { TraitsState } from '@/components/traits';

type CharState = ReturnType<typeof useCharacterState>;
type SessState = ReturnType<typeof useSessionState>;

export function buildCharacterSheetState(
  charState: CharState,
  sessionState: SessState,
  hopeWithScars: HopeWithScarsState
) {
  return {
    identity: charState.identity,
    ancestry: charState.ancestry,
    community: charState.community,
    classSelection: charState.classSelection,
    progression: charState.progression,
    gold: charState.gold,
    thresholds: charState.thresholds,
    equipment: charState.equipment,
    inventory: charState.inventory,
    loadout: charState.loadout,
    cardUsage: sessionState.cardUsage,
    experiences: charState.experiences,
    conditions: charState.conditions,
    traits: charState.traits,
    coreScores: charState.coreScores,
    resources: charState.resources,
    unlockedSubclassFeatures: charState.unlockedSubclassFeatures,
    customFeatures: charState.customFeatures,
    leveling: charState.leveling,
    hopeWithScars,
    deathState: sessionState.deathState,
    companion: sessionState.companion,
    companionEnabled: sessionState.companionEnabled,
    beastformEnabled: sessionState.beastformEnabled,
    notes: sessionState.notes,
    campaignNotes: sessionState.campaignNotes,
    tableActions: sessionState.tableActions,
    restState: sessionState.restState,
    countdowns: sessionState.countdowns,
    downtimeActivities: sessionState.downtimeActivities,
    sessions: sessionState.sessions,
    currentSessionId: sessionState.currentSessionId,
    quickView: sessionState.quickView,
    activeEffects: sessionState.activeEffects,
    beastform: sessionState.beastform,
  };
}

export type CharacterSheetState = ReturnType<typeof buildCharacterSheetState>;

export function buildCharacterSheetHandlers(
  charState: CharState,
  sessionState: SessState,
  handleLevelUp: () => void,
  handleSetHopeWithScars: (s: HopeWithScarsState) => void
) {
  return {
    setIdentity: charState.setIdentity,
    setAncestry: charState.setAncestry,
    setCommunity: charState.setCommunity,
    setClassSelection: charState.setClassSelection,
    setProgression: charState.setProgression,
    setGold: charState.setGold,
    setThresholds: charState.setThresholds,
    setEquipment: charState.setEquipment,
    setInventory: charState.setInventory,
    setLoadout: charState.setLoadout,
    setCardUsage: sessionState.setCardUsage,
    setExperiences: charState.setExperiences,
    setConditions: charState.setConditions,
    setTraits: charState.setTraits,
    setCoreScores: charState.setCoreScores,
    setResources: charState.setResources,
    onLevelUp: handleLevelUp,
    setHopeWithScars: handleSetHopeWithScars,
    setDeathState: sessionState.setDeathState,
    setCompanion: sessionState.setCompanion,
    setCompanionEnabled: sessionState.setCompanionEnabled,
    setBeastformEnabled: sessionState.setBeastformEnabled,
    setNotes: sessionState.setNotes,
    setCampaignNotes: sessionState.setCampaignNotes,
    setTableActions: sessionState.setTableActions,
    setRestState: sessionState.setRestState,
    setCountdowns: sessionState.setCountdowns,
    setDowntimeActivities: sessionState.setDowntimeActivities,
    setSessions: (s: SessionEntry[], id: string | null) => {
      sessionState.setSessions(s);
      sessionState.setCurrentSessionId(id);
    },
    setQuickView: sessionState.setQuickView,
    setActiveEffects: sessionState.setActiveEffects,
    setBeastform: sessionState.setBeastform,
    setCustomFeatures: charState.setCustomFeatures,
    setLeveling: charState.setLeveling,
  };
}

export type CharacterSheetBaseHandlers = ReturnType<
  typeof buildCharacterSheetHandlers
>;

export function buildHopeWithScarsState(
  charState: CharState,
  sessionState: SessState
): HopeWithScarsState {
  return {
    current: charState.resources.hope.current,
    max: charState.resources.hope.max,
    scars: sessionState.scars,
    extraSlots: sessionState.extraHopeSlots,
    companionHopeFilled: sessionState.companionHopeFilled,
    autoCalculateMax: charState.resources.autoCalculateHopeMax !== false,
  };
}

export function buildTraitModalItems(traits: TraitsState) {
  return Object.entries(traits).map(([name, val]) => ({
    name,
    marked: val.marked,
  }));
}

export function buildExperienceModalItems(experiences: ExperiencesState) {
  return experiences.items.map(exp => ({
    id: exp.id,
    name: exp.name,
    value: exp.value,
  }));
}

export function buildOwnedCardNames(loadout: CharState['loadout']) {
  return [
    ...loadout.activeCards.map(c => c.name),
    ...loadout.vaultCards.map(c => c.name),
  ];
}

export const buildReadOnlyHandlers = (): CharacterSheetBaseHandlers =>
  new Proxy({} as CharacterSheetBaseHandlers, {
    get: () => () => {},
  });
