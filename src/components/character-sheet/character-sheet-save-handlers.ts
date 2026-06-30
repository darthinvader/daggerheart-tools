import {
  type Dispatch,
  type SetStateAction,
  startTransition,
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  useCharacterState,
  useSessionState,
} from '@/components/character-sheet/character-state-hooks';
import type { CompanionState } from '@/components/companion/types';
import type { CoreScoresState } from '@/components/core-scores';
import type { ExperiencesState } from '@/components/experiences';
import type { LevelUpResult, LevelUpSelection } from '@/components/level-up';
import type { ResourcesState } from '@/components/resources';
import type { HopeWithScarsState } from '@/components/scars/hope-with-scars-display';
import type { SessionEntry } from '@/components/session-tracker/types';
import type { TraitsState } from '@/components/traits';
import type { CharacterRecord } from '@/lib/api/characters';
import type { ThresholdsSettings } from '@/lib/schemas/character-state';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import type {
  NormalizedQuickViewPreferences,
  QuickViewPreferences,
  SetQuickView,
} from '@/lib/schemas/quick-view';
import {
  mapAncestryToApi,
  mapClassSelectionToApi,
  mapCommunityToApi,
  mapConditionsToApi,
  mapCoreScoresToApi,
  mapEquipmentToApi,
  mapExperiencesToApi,
  mapGoldToApi,
  mapHopeWithScarsToApi,
  mapIdentityToApi,
  mapInventoryToApi,
  mapLoadoutToApi,
  mapProgressionToApi,
  mapQuickViewToApi,
  mapResourcesToApi,
  mapSessionsToApi,
  mapTableActionsToApi,
  mapTraitsToApi,
  RECORD_FIELD_MAPPERS,
} from './character-record-bridge';
import {
  buildCharacterSheetHandlers,
  buildReadOnlyHandlers,
  type CharacterSheetBaseHandlers,
} from './character-sheet-state-builders';
import {
  applyLevelUpCoreScores,
  applyLevelUpExperiences,
  applyLevelUpResources,
  applyLevelUpStructuralSelections,
  applyLevelUpThresholds,
  applyLevelUpTraits,
  applySubclassUpgradeUnlock,
  buildLevelUpSchedulePatch,
  computeUpdatedCompanionFromLevelUpResult,
  computeUpdatedTierHistory,
  type SelectionHandlers,
  shouldUpdateCompanion,
} from './level-up-apply';

type CharState = ReturnType<typeof useCharacterState>;
type SessState = ReturnType<typeof useSessionState>;
type QuickViewInput = QuickViewPreferences | NormalizedQuickViewPreferences;

const STRUCTURAL_LEVEL_UP_OPTIONS = new Set(['subclass']);

function processLevelUpSelection(
  selection: LevelUpSelection,
  handlers: SelectionHandlers
): void {
  if (selection.optionId !== 'subclass') return;
  const upgrade = selection.details?.selectedSubclassUpgrade;
  if (!upgrade) return;
  handlers.setUnlockedSubclassFeatures(prev =>
    applySubclassUpgradeUnlock(prev, upgrade)
  );
}

function processLevelUpResult(
  result: LevelUpResult,
  handlers: SelectionHandlers & {
    setTraits: Dispatch<SetStateAction<TraitsState>>;
    setExperiences: Dispatch<SetStateAction<ExperiencesState>>;
    setResources: Dispatch<SetStateAction<ResourcesState>>;
    setCoreScores: Dispatch<SetStateAction<CoreScoresState>>;
    setThresholds: Dispatch<SetStateAction<ThresholdsSettings>>;
    setCompanion?: Dispatch<SetStateAction<CompanionState | undefined>>;
    setProgression: Dispatch<
      SetStateAction<{
        currentLevel: number;
        currentTier: string;
        tierHistory: Record<string, number>;
      }>
    >;
    setIsLevelUpOpen: Dispatch<SetStateAction<boolean>>;
  },
  currentTier: string,
  tierHistory: Record<string, number>,
  structuralSnapshot: {
    loadout: LoadoutSelection;
    classSelection: ClassSelection | null;
  }
): void {
  const updatedTierHistory = computeUpdatedTierHistory(
    result,
    currentTier,
    tierHistory
  );

  handlers.setProgression({
    currentLevel: result.newLevel,
    currentTier: result.newTier,
    tierHistory: updatedTierHistory,
  });

  handlers.setTraits(prev => applyLevelUpTraits(prev, result));
  handlers.setExperiences(prev => applyLevelUpExperiences(prev, result));
  handlers.setResources(prev => applyLevelUpResources(prev, result));
  handlers.setCoreScores(prev => applyLevelUpCoreScores(prev, result));
  handlers.setThresholds(prev => applyLevelUpThresholds(prev));

  const structural = applyLevelUpStructuralSelections(
    structuralSnapshot.loadout,
    structuralSnapshot.classSelection,
    result
  );
  handlers.setLoadout(structural.loadout);
  handlers.setClassSelection(structural.classSelection);

  for (const selection of result.selections) {
    if (!STRUCTURAL_LEVEL_UP_OPTIONS.has(selection.optionId)) continue;
    processLevelUpSelection(selection, handlers);
  }

  if (shouldUpdateCompanion(result) && handlers.setCompanion) {
    handlers.setCompanion(
      prev => computeUpdatedCompanionFromLevelUpResult(prev, result) ?? prev
    );
  }

  handlers.setIsLevelUpOpen(false);
}

function createAutoSaveHandler<T>(
  setter: (value: T | ((prev: T) => T)) => void,
  toApiUpdates: (v: T) => Partial<CharacterRecord>,
  scheduleSave: (updates: Partial<CharacterRecord>) => void,
  isHydrated: boolean
) {
  return (value: T | ((prev: T) => T)) => {
    if (typeof value === 'function') {
      startTransition(() => {
        setter(prev => {
          const next = (value as (prev: T) => T)(prev);
          if (isHydrated) scheduleSave(toApiUpdates(next));
          return next;
        });
      });
    } else {
      startTransition(() => {
        setter(value);
      });
      if (isHydrated) scheduleSave(toApiUpdates(value));
    }
  };
}

function createHopeWithScarsHandler({
  charState,
  sessionState,
  scheduleSave,
  isHydrated,
  serverData,
}: {
  charState: CharState;
  sessionState: SessState;
  scheduleSave: (updates: Partial<CharacterRecord>) => void;
  isHydrated: boolean;
  serverData: CharacterRecord | undefined;
}) {
  return (newState: HopeWithScarsState) => {
    charState.setResources(prev => ({
      ...prev,
      hope: { current: newState.current, max: newState.max },
      autoCalculateHopeMax: newState.autoCalculateMax !== false,
    }));
    sessionState.setScars(newState.scars);
    sessionState.setExtraHopeSlots(newState.extraSlots ?? 0);
    sessionState.setCompanionHopeFilled(newState.companionHopeFilled ?? false);
    if (isHydrated) {
      scheduleSave(
        mapHopeWithScarsToApi(
          { current: newState.current, max: newState.max },
          newState.scars,
          newState.extraSlots ?? 0,
          newState.companionHopeFilled ?? false,
          serverData?.resources,
          newState.autoCalculateMax !== false
        )
      );
    }
  };
}

function createSessionsHandler({
  sessionState,
  scheduleSave,
  isHydrated,
}: {
  sessionState: SessState;
  scheduleSave: (updates: Partial<CharacterRecord>) => void;
  isHydrated: boolean;
}) {
  return (sessions: SessionEntry[], id: string | null) => {
    sessionState.setSessions(sessions);
    sessionState.setCurrentSessionId(id);
    if (isHydrated) scheduleSave(mapSessionsToApi(sessions, id));
  };
}

function createLevelUpConfirmHandler({
  charState,
  sessionState,
  setIsLevelUpOpen,
  scheduleSave,
}: {
  charState: CharState;
  sessionState: SessState;
  setIsLevelUpOpen: Dispatch<SetStateAction<boolean>>;
  scheduleSave: (updates: Partial<CharacterRecord>) => void;
}) {
  return (result: LevelUpResult) => {
    const snapshot = {
      traits: charState.traits,
      experiences: charState.experiences,
      resources: charState.resources,
      coreScores: charState.coreScores,
      thresholds: charState.thresholds,
      loadout: charState.loadout,
      classSelection: charState.classSelection,
      companion: sessionState.companion,
      currentTier: charState.progression.currentTier,
      tierHistory: charState.progression.tierHistory,
      unlockedSubclassFeatures: charState.unlockedSubclassFeatures,
      leveling: charState.leveling,
    };

    processLevelUpResult(
      result,
      {
        setProgression: charState.setProgression,
        setThresholds: charState.setThresholds,
        setIsLevelUpOpen,
        setTraits: charState.setTraits,
        setExperiences: charState.setExperiences,
        setResources: charState.setResources,
        setCoreScores: charState.setCoreScores,
        setLoadout: charState.setLoadout,
        setClassSelection: charState.setClassSelection,
        setUnlockedSubclassFeatures: charState.setUnlockedSubclassFeatures,
        setCompanion: sessionState.setCompanion,
      },
      charState.progression.currentTier,
      charState.progression.tierHistory,
      {
        loadout: snapshot.loadout,
        classSelection: snapshot.classSelection,
      }
    );

    const patch = buildLevelUpSchedulePatch(result, snapshot);
    if (patch.leveling) charState.setLeveling(patch.leveling);
    scheduleSave(patch);
  };
}

function buildAutoSaveHandlers({
  baseHandlers,
  charState,
  sessionState,
  serverData,
  scheduleSave,
  isHydrated,
}: {
  baseHandlers: CharacterSheetBaseHandlers;
  charState: CharState;
  sessionState: SessState;
  serverData: CharacterRecord | undefined;
  scheduleSave: (updates: Partial<CharacterRecord>) => void;
  isHydrated: boolean;
}) {
  const bind = <T>(
    setter: React.Dispatch<React.SetStateAction<T>>,
    toApi: (v: T) => Partial<CharacterRecord>
  ) => createAutoSaveHandler(setter, toApi, scheduleSave, isHydrated);

  const recordFieldHandlers = {
    setThresholds: bind(
      charState.setThresholds,
      RECORD_FIELD_MAPPERS.thresholds
    ),
    setCustomFeatures: bind(
      charState.setCustomFeatures,
      RECORD_FIELD_MAPPERS.customFeatures
    ),
    setLeveling: bind(charState.setLeveling, RECORD_FIELD_MAPPERS.leveling),
    setNotes: bind(sessionState.setNotes, RECORD_FIELD_MAPPERS.notes),
    setCampaignNotes: bind(
      sessionState.setCampaignNotes,
      RECORD_FIELD_MAPPERS.campaignNotes
    ),
    setCompanion: bind(
      sessionState.setCompanion,
      RECORD_FIELD_MAPPERS.companion
    ),
    setCompanionEnabled: bind(
      sessionState.setCompanionEnabled,
      RECORD_FIELD_MAPPERS.companionEnabled
    ),
    setBeastformEnabled: bind(
      sessionState.setBeastformEnabled,
      RECORD_FIELD_MAPPERS.beastformEnabled
    ),
    setCountdowns: bind(
      sessionState.setCountdowns,
      RECORD_FIELD_MAPPERS.countdowns
    ),
    setDowntimeActivities: bind(
      sessionState.setDowntimeActivities,
      RECORD_FIELD_MAPPERS.downtimeActivities
    ),
    setBeastform: bind(
      sessionState.setBeastform,
      RECORD_FIELD_MAPPERS.beastform
    ),
  };

  return {
    ...baseHandlers,
    ...recordFieldHandlers,
    setIdentity: bind(charState.setIdentity, v =>
      mapIdentityToApi(v, serverData?.identity)
    ),
    setAncestry: bind(charState.setAncestry, v =>
      mapAncestryToApi(v, serverData?.identity)
    ),
    setCommunity: bind(charState.setCommunity, v =>
      mapCommunityToApi(v, serverData?.identity)
    ),
    setClassSelection: bind(
      charState.setClassSelection,
      mapClassSelectionToApi
    ),
    setTraits: bind(charState.setTraits, mapTraitsToApi),
    setEquipment: bind(charState.setEquipment, v =>
      mapEquipmentToApi(v, serverData?.equipment)
    ),
    setInventory: bind(charState.setInventory, v =>
      mapInventoryToApi(v, serverData?.inventory)
    ),
    setLoadout: bind(charState.setLoadout, v =>
      mapLoadoutToApi(v, serverData?.domains)
    ),
    setProgression: bind(charState.setProgression, v =>
      mapProgressionToApi(v, charState.unlockedSubclassFeatures)
    ),
    setGold: bind(charState.setGold, v =>
      mapGoldToApi(v, serverData?.resources)
    ),
    setConditions: bind(charState.setConditions, mapConditionsToApi),
    setExperiences: bind(charState.setExperiences, mapExperiencesToApi),
    setResources: bind(charState.setResources, v =>
      mapResourcesToApi(v, charState.gold, serverData?.resources)
    ),
    setCoreScores: bind(charState.setCoreScores, mapCoreScoresToApi),
    setHopeWithScars: createHopeWithScarsHandler({
      charState,
      sessionState,
      scheduleSave,
      isHydrated,
      serverData,
    }),
    setSessions: createSessionsHandler({
      sessionState,
      scheduleSave,
      isHydrated,
    }),
    setTableActions: bind(sessionState.setTableActions, mapTableActionsToApi),
    setQuickView: createAutoSaveHandler(
      sessionState.setQuickView as (
        value:
          | QuickViewInput
          | ((prev: NormalizedQuickViewPreferences) => QuickViewInput)
      ) => void,
      mapQuickViewToApi,
      scheduleSave,
      isHydrated
    ) as SetQuickView,
  };
}

export function useCharacterSheetHandlers({
  charState,
  sessionState,
  serverData,
  scheduleSave,
  isHydrated,
  readOnly,
  handleLevelUp,
}: {
  charState: CharState;
  sessionState: SessState;
  serverData: CharacterRecord | undefined;
  scheduleSave: (updates: Partial<CharacterRecord>) => void;
  isHydrated: boolean;
  readOnly?: boolean;
  handleLevelUp: () => void;
}) {
  const baseHandlers = useMemo(
    () =>
      buildCharacterSheetHandlers(
        charState,
        sessionState,
        handleLevelUp,
        () => {}
      ),
    [charState, sessionState, handleLevelUp]
  );

  const readOnlyHandlers = useMemo(() => buildReadOnlyHandlers(), []);

  const handlers = useMemo(() => {
    if (readOnly) return readOnlyHandlers;
    return buildAutoSaveHandlers({
      baseHandlers,
      charState,
      sessionState,
      serverData,
      scheduleSave,
      isHydrated,
    });
  }, [
    baseHandlers,
    charState,
    sessionState,
    serverData,
    scheduleSave,
    isHydrated,
    readOnly,
    readOnlyHandlers,
  ]);

  return { handlers, readOnlyHandlers };
}

export function useLevelUpHandlers(
  charState: CharState,
  sessionState: SessState,
  scheduleSave: (updates: Partial<CharacterRecord>) => void
) {
  const [isLevelUpOpen, setIsLevelUpOpen] = useState(false);
  const handleLevelUp = useCallback(() => setIsLevelUpOpen(true), []);

  const handleLevelUpConfirm = useCallback(
    (result: LevelUpResult) => {
      createLevelUpConfirmHandler({
        charState,
        sessionState,
        setIsLevelUpOpen,
        scheduleSave,
      })(result);
    },
    [charState, sessionState, scheduleSave]
  );

  return {
    isLevelUpOpen,
    setIsLevelUpOpen,
    handleLevelUp,
    handleLevelUpConfirm,
  };
}
