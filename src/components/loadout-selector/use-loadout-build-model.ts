import { useCallback, useMemo, useState } from 'react';

import type { SheetSectionMode } from '@/lib/character-sheet/section-mode';
import type { CardUsageMap, CardUsageState } from '@/lib/schemas/card-state';
import type { DomainCardLite, LoadoutSelection } from '@/lib/schemas/loadout';
import {
  getLoadoutRulesForLevel,
  type LoadoutRules,
} from '@/lib/schemas/loadout';

import {
  createHomebrewSaveHandler,
  createMaxActiveCardsHandler,
  createMoveCardHandler,
  createQuickSwapToActiveHandler,
  createQuickSwapToVaultHandler,
  createRemoveActiveCardHandler,
  createRemoveVaultCardHandler,
  createSwapToActiveHandler,
  createSwapToVaultHandler,
  createToggleActivationHandler,
} from './loadout-handlers';

export type LoadoutBuildModel = ReturnType<typeof useLoadoutBuildModel>;

export function useLoadoutBuildModel({
  selection,
  onChange,
  level = 1,
  mode = 'build',
  readOnly = false,
  cardUsage,
  onCardUsageChange,
}: {
  selection: LoadoutSelection;
  onChange?: (selection: LoadoutSelection) => void;
  level?: number;
  classDomains?: string[];
  mode?: SheetSectionMode;
  readOnly?: boolean;
  cardUsage?: CardUsageMap;
  onCardUsageChange?: (
    cardName: string,
    patch: Partial<CardUsageState>
  ) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftSelection, setDraftSelection] =
    useState<LoadoutSelection>(selection);
  const [homebrewEditCard, setHomebrewEditCard] =
    useState<DomainCardLite | null>(null);

  const baseRules = useMemo(() => getLoadoutRulesForLevel(level), [level]);
  const [maxActiveCards, setMaxActiveCards] = useState(
    baseRules.maxActiveCards
  );

  const rules: LoadoutRules = useMemo(
    () => ({
      ...baseRules,
      maxActiveCards:
        mode === 'play' ? baseRules.maxActiveCards : maxActiveCards,
    }),
    [baseRules, maxActiveCards, mode]
  );

  const handleEditToggle = useCallback(() => {
    if (!isEditing) setDraftSelection(selection);
    setIsEditing(prev => !prev);
  }, [isEditing, selection]);

  const handleSave = useCallback(
    () => onChange?.(draftSelection),
    [draftSelection, onChange]
  );
  const handleCancel = useCallback(
    () => setDraftSelection(selection),
    [selection]
  );
  const handleChange = useCallback(
    (newSelection: LoadoutSelection) => setDraftSelection(newSelection),
    []
  );
  const handleComplete = useCallback(
    (completedSelection: LoadoutSelection) =>
      setDraftSelection(completedSelection),
    []
  );

  const activeCardsLength = isEditing
    ? (draftSelection?.activeCards?.length ?? 0)
    : (selection?.activeCards?.length ?? 0);
  const handleChangeMaxActiveCards = useMemo(
    () => createMaxActiveCardsHandler(setMaxActiveCards, activeCardsLength),
    [activeCardsLength]
  );

  const isBuild = mode === 'build';
  const isPlay = mode === 'play';
  const canPickCards = isBuild && !readOnly;
  const canManageLoadout = !readOnly;

  const handleSwapToVault = useMemo(
    () =>
      isPlay
        ? createQuickSwapToVaultHandler(selection, rules, onChange)
        : createSwapToVaultHandler(selection, onChange),
    [isPlay, selection, rules, onChange]
  );
  const handleSwapToActive = useMemo(
    () =>
      isPlay
        ? createQuickSwapToActiveHandler(selection, rules, onChange)
        : createSwapToActiveHandler(selection, rules.maxActiveCards, onChange),
    [isPlay, selection, rules, onChange]
  );
  const handleMoveCard = useMemo(
    () => createMoveCardHandler(selection, rules.maxActiveCards, onChange),
    [selection, rules.maxActiveCards, onChange]
  );
  const handleRemoveActiveCard = useMemo(
    () => createRemoveActiveCardHandler(selection, onChange),
    [selection, onChange]
  );
  const handleRemoveVaultCard = useMemo(
    () => createRemoveVaultCardHandler(selection, onChange),
    [selection, onChange]
  );
  const handleToggleActivation = useMemo(
    () => createToggleActivationHandler(selection, onChange),
    [selection, onChange]
  );
  const handleHomebrewSave = useMemo(
    () => createHomebrewSaveHandler(onChange),
    [onChange]
  );

  return {
    selection,
    rules,
    mode,
    isBuild,
    isPlay,
    canPickCards,
    canManageLoadout,
    isEditing,
    draftSelection,
    homebrewEditCard,
    setHomebrewEditCard,
    handleEditToggle,
    handleSave,
    handleCancel,
    handleChange,
    handleComplete,
    handleChangeMaxActiveCards,
    handleSwapToVault,
    handleSwapToActive,
    handleMoveCard,
    handleRemoveActiveCard,
    handleRemoveVaultCard,
    handleToggleActivation,
    handleHomebrewSave,
    cardUsage,
    onCardUsageChange,
  };
}
