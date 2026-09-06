import { useQuery } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  useCharacterState,
  useSessionState,
} from '@/components/character-sheet/character-state-hooks';
import { DEFAULT_RESOURCES_STATE } from '@/components/resources';
import { fetchCharacter } from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';

import { getHasCompanionFeatureFromClassDraft } from './character-record-bridge';
import {
  useCharacterSheetHandlers,
  useLevelUpHandlers,
} from './character-sheet-save-handlers';
import {
  buildCharacterSheetState,
  buildExperienceModalItems,
  buildHopeWithScarsState,
  buildOwnedCardNames,
  buildTraitModalItems,
  type CharacterSheetState,
} from './character-sheet-state-builders';
import {
  useHydrateCharacterState,
  useRemoteCharacterRehydrate,
  useSheetAutoSave,
} from './use-character-cloud-sync';

export function useHasCompanionFeature(state: CharacterSheetState) {
  return useMemo(() => {
    const selection = state.classSelection;
    if (!selection?.className || !selection?.subclassName) return false;
    return getHasCompanionFeatureFromClassDraft({
      mode: selection.mode || 'standard',
      className: selection.className,
      subclassName: selection.subclassName,
      homebrewClass: selection.homebrewClass,
    });
  }, [state.classSelection]);
}

function useAutoEnableCompanion({
  isHydrated,
  state,
  hasCompanionFeature,
  setCompanionEnabled,
}: {
  isHydrated: boolean;
  state: CharacterSheetState;
  hasCompanionFeature: boolean;
  setCompanionEnabled: (value: boolean) => void;
}) {
  const enableCompanion = useEffectEvent(() => setCompanionEnabled(true));

  useEffect(() => {
    if (!isHydrated) return;
    if (!state.companionEnabled && (hasCompanionFeature || state.companion)) {
      enableCompanion();
    }
  }, [
    hasCompanionFeature,
    isHydrated,
    state.companion,
    state.companionEnabled,
  ]);
}

function useAutoEnableBeastform({
  isHydrated,
  state,
  setBeastformEnabled,
}: {
  isHydrated: boolean;
  state: CharacterSheetState;
  setBeastformEnabled: (value: boolean) => void;
}) {
  const enableBeastform = useEffectEvent(() => setBeastformEnabled(true));
  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  useEffect(() => {
    if (!isHydrated) return;
    if (!state.beastformEnabled && isNativeDruid) {
      enableBeastform();
    }
  }, [isHydrated, isNativeDruid, state.beastformEnabled]);
}

function useDerivedModalData(charState: ReturnType<typeof useCharacterState>) {
  const currentTraitsForModal = useMemo(
    () => buildTraitModalItems(charState.traits),
    [charState.traits]
  );
  const currentExperiencesForModal = useMemo(
    () => buildExperienceModalItems(charState.experiences),
    [charState.experiences]
  );
  const ownedCardNames = useMemo(
    () => buildOwnedCardNames(charState.loadout),
    [charState.loadout]
  );
  return { currentTraitsForModal, currentExperiencesForModal, ownedCardNames };
}

export function useCharacterSheetWithApi(
  characterId: string,
  options?: { readOnly?: boolean }
) {
  const {
    data: serverData,
    isLoading,
    error,
  } = useQuery({
    queryKey: characterQueryKeys.detail(characterId),
    queryFn: () => fetchCharacter(characterId),
    enabled: Boolean(characterId),
  });

  const charState = useCharacterState(DEFAULT_RESOURCES_STATE);
  const sessionState = useSessionState();
  const isHydratedRef = useRef(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isNewCharacter, setIsNewCharacterState] = useState(false);
  const [trackedCharacterId, setTrackedCharacterId] = useState(characterId);

  if (trackedCharacterId !== characterId) {
    setTrackedCharacterId(characterId);
    setIsHydrated(false);
    setIsNewCharacterState(false);
  }

  useEffect(() => {
    isHydratedRef.current = false;
  }, [characterId]);

  const { scheduleSave, flushSave, isSaving, lastSaved } = useSheetAutoSave(
    characterId,
    {
      readOnly: options?.readOnly,
    }
  );

  const hopeWithScars = useMemo(
    () => buildHopeWithScarsState(charState, sessionState),
    [charState, sessionState]
  );

  const state = useMemo(
    () => buildCharacterSheetState(charState, sessionState, hopeWithScars),
    [charState, sessionState, hopeWithScars]
  );

  const {
    isLevelUpOpen,
    setIsLevelUpOpen,
    handleLevelUp,
    handleLevelUpConfirm,
  } = useLevelUpHandlers(charState, sessionState, scheduleSave);

  const { handlers } = useCharacterSheetHandlers({
    charState,
    sessionState,
    serverData,
    scheduleSave,
    isHydrated,
    readOnly: options?.readOnly,
    handleLevelUp,
  });

  const hasCompanionFeature = useHasCompanionFeature(state);

  useAutoEnableCompanion({
    isHydrated,
    state,
    hasCompanionFeature,
    setCompanionEnabled: handlers.setCompanionEnabled,
  });

  useAutoEnableBeastform({
    isHydrated,
    state,
    setBeastformEnabled: handlers.setBeastformEnabled,
  });

  useHydrateCharacterState({
    serverData,
    charState,
    sessionState,
    isHydratedRef,
    setIsHydrated,
    setIsNewCharacterState,
  });

  useRemoteCharacterRehydrate({
    characterId,
    isHydrated,
    charState,
    sessionState,
  });

  const setIsNewCharacter = useCallback(
    (value: boolean) => {
      setIsNewCharacterState(value);
      if (isHydratedRef.current) {
        scheduleSave({ isNewCharacter: value });
      }
    },
    [scheduleSave]
  );

  const { currentTraitsForModal, currentExperiencesForModal, ownedCardNames } =
    useDerivedModalData(charState);

  return {
    state,
    handlers,
    isLoading,
    isHydrated,
    isNewCharacter,
    setIsNewCharacter,
    error,
    isLevelUpOpen,
    setIsLevelUpOpen,
    handleLevelUpConfirm,
    currentTraitsForModal,
    currentExperiencesForModal,
    ownedCardNames,
    isSaving,
    lastSaved,
    flushSave,
    characterId,
  };
}
