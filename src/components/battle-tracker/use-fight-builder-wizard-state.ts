/**
 * Fight Builder Wizard — state + calculations + handlers.
 *
 * Owns pc count / tier / difficulty / selected tray / search / view /
 * custom-builder flags, derives battle-point math and the filtered +
 * suggested adversary lists, and exposes the action callbacks the shell
 * wires into the presentational sub-views.
 */
import { useCallback, useMemo, useState } from 'react';

import { ROLE_POINT_COSTS } from '@/components/battle-tracker/adversary-card-shared';
import { ADVERSARIES } from '@/lib/data/adversaries';
import type { Adversary } from '@/lib/schemas/adversaries';

import {
  addAdversarySelection,
  DIFFICULTY_MODIFIERS,
  type DifficultyKey,
  type EncounterSuggestion,
  getEncounterSuggestions,
  removeAdversarySelection,
  type SelectedAdversary,
} from './fight-builder-wizard-helpers';

export type EncounterPickerMode = 'builder' | 'quick';

export interface UseFightBuilderWizardArgs {
  mode?: EncounterPickerMode;
  adversariesPool?: Adversary[];
  currentCharacterCount: number;
  onAddAdversaries: (
    adversaries: { adversary: Adversary; count: number }[]
  ) => void;
  onOpenChange: (open: boolean) => void;
}

export interface UseFightBuilderWizardResult {
  pcCount: number;
  setPcCount: (value: number) => void;
  partyTier: '1' | '2' | '3' | '4';
  setPartyTier: (value: '1' | '2' | '3' | '4') => void;
  difficulty: DifficultyKey;
  setDifficulty: (value: DifficultyKey) => void;
  selectedAdversaries: SelectedAdversary[];
  search: string;
  setSearch: (value: string) => void;
  showSuggestions: boolean;
  setShowSuggestions: (value: boolean) => void;
  viewingAdversary: Adversary | null;
  setViewingAdversary: (value: Adversary | null) => void;
  showCustomBuilder: boolean;
  setShowCustomBuilder: (value: boolean) => void;
  baseBattlePoints: number;
  modifiedPoints: number;
  spentPoints: number;
  remainingPoints: number;
  isBalanced: boolean;
  isOverBudget: boolean;
  filteredAdversaries: Adversary[];
  suggestions: EncounterSuggestion[];
  addAdversary: (adversary: Adversary) => void;
  removeAdversary: (name: string) => void;
  applySuggestion: (suggestion: EncounterSuggestion) => void;
  reset: () => void;
  handleConfirm: () => void;
  handleAddCustomAdversary: (adversary: Adversary) => void;
  handleOpenCustomBuilder: () => void;
  handleCloseDetail: () => void;
  handleCancel: () => void;
  canAffordViewing: boolean;
  mode: EncounterPickerMode;
  tierFilter: string;
  setTierFilter: (value: string) => void;
  roleFilter: string;
  setRoleFilter: (value: string) => void;
  clearFilters: () => void;
  activeFilters: number;
}

function matchesSearch(adv: Adversary, search: string): boolean {
  if (search === '') return true;
  const lower = search.toLowerCase();
  return (
    adv.name.toLowerCase().includes(lower) ||
    adv.role.toLowerCase().includes(lower) ||
    adv.description.toLowerCase().includes(lower)
  );
}

/** Search/tier/role filter state + the filtered adversary list. */
function useWizardFilters(
  isQuick: boolean,
  partyTier: '1' | '2' | '3' | '4',
  sourceAdversaries: Adversary[]
) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');

  const filteredAdversaries = useMemo(() => {
    return sourceAdversaries.filter(adv => {
      const tierMatch = isQuick
        ? tierFilter === 'All' || adv.tier === tierFilter
        : adv.tier === partyTier;
      const roleMatch = isQuick
        ? roleFilter === 'All' || adv.role === roleFilter
        : true;
      return tierMatch && roleMatch && matchesSearch(adv, search);
    });
  }, [isQuick, partyTier, roleFilter, search, sourceAdversaries, tierFilter]);

  const activeFilters =
    (isQuick && tierFilter !== 'All' ? 1 : 0) +
    (isQuick && roleFilter !== 'All' ? 1 : 0);

  const clearFilters = useCallback(() => {
    setTierFilter('All');
    setRoleFilter('All');
    setSearch('');
  }, []);

  return {
    search,
    setSearch,
    tierFilter,
    setTierFilter,
    roleFilter,
    setRoleFilter,
    filteredAdversaries,
    activeFilters,
    clearFilters,
  };
}

/** Selected-tray state + add/remove callbacks. */
function useWizardSelection() {
  const [selectedAdversaries, setSelectedAdversaries] = useState<
    SelectedAdversary[]
  >([]);

  const addAdversary = useCallback((adversary: Adversary) => {
    setSelectedAdversaries(prev => addAdversarySelection(prev, adversary));
  }, []);

  const removeAdversary = useCallback((name: string) => {
    setSelectedAdversaries(prev => removeAdversarySelection(prev, name));
  }, []);

  return {
    selectedAdversaries,
    setSelectedAdversaries,
    addAdversary,
    removeAdversary,
  };
}

/** Battle-point budget math for the current party/difficulty/selection. */
function useBattlePoints(
  isQuick: boolean,
  pcCount: number,
  difficulty: DifficultyKey,
  selectedAdversaries: SelectedAdversary[]
) {
  const baseBattlePoints = 3 * pcCount + 2;
  const modifiedPoints =
    baseBattlePoints + DIFFICULTY_MODIFIERS[difficulty].modifier;

  const spentPoints = useMemo(
    () =>
      selectedAdversaries.reduce((sum, { adversary, count }) => {
        const cost = ROLE_POINT_COSTS[adversary.role] ?? 2;
        return sum + cost * count;
      }, 0),
    [selectedAdversaries]
  );

  const remainingPoints = isQuick
    ? Number.MAX_SAFE_INTEGER
    : modifiedPoints - spentPoints;
  const isBalanced = isQuick || Math.abs(modifiedPoints - spentPoints) <= 1;
  const isOverBudget = !isQuick && modifiedPoints - spentPoints < -1;

  return {
    baseBattlePoints,
    modifiedPoints,
    spentPoints,
    remainingPoints,
    isBalanced,
    isOverBudget,
  };
}

export function useFightBuilderWizardState({
  mode = 'builder',
  adversariesPool,
  currentCharacterCount,
  onAddAdversaries,
  onOpenChange,
}: UseFightBuilderWizardArgs): UseFightBuilderWizardResult {
  const isQuick = mode === 'quick';
  const [pcCount, setPcCount] = useState(currentCharacterCount || 4);
  const [partyTier, setPartyTier] = useState<'1' | '2' | '3' | '4'>('1');
  const [difficulty, setDifficulty] = useState<DifficultyKey>('standard');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [viewingAdversary, setViewingAdversary] = useState<Adversary | null>(
    null
  );
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);

  const sourceAdversaries = adversariesPool ?? ADVERSARIES;

  const {
    search,
    setSearch,
    tierFilter,
    setTierFilter,
    roleFilter,
    setRoleFilter,
    filteredAdversaries,
    activeFilters,
    clearFilters,
  } = useWizardFilters(isQuick, partyTier, sourceAdversaries);

  const {
    selectedAdversaries,
    setSelectedAdversaries,
    addAdversary,
    removeAdversary,
  } = useWizardSelection();

  const {
    baseBattlePoints,
    modifiedPoints,
    spentPoints,
    remainingPoints,
    isBalanced,
    isOverBudget,
  } = useBattlePoints(isQuick, pcCount, difficulty, selectedAdversaries);

  const suggestions = useMemo(
    () => (isQuick ? [] : getEncounterSuggestions({ partyTier, pcCount })),
    [isQuick, partyTier, pcCount]
  );

  const applySuggestion = useCallback(
    (suggestion: EncounterSuggestion) => {
      setSelectedAdversaries(suggestion.adversaries);
      setShowSuggestions(false);
    },
    [setSelectedAdversaries]
  );

  const reset = useCallback(() => {
    setSelectedAdversaries([]);
    setSearch('');
    setShowSuggestions(true);
  }, [setSelectedAdversaries, setSearch]);

  const handleConfirm = useCallback(() => {
    onAddAdversaries(selectedAdversaries);
    setSelectedAdversaries([]);
    onOpenChange(false);
  }, [
    onAddAdversaries,
    onOpenChange,
    selectedAdversaries,
    setSelectedAdversaries,
  ]);

  const handleAddCustomAdversary = useCallback(
    (adversary: Adversary) => {
      addAdversary(adversary);
      setShowCustomBuilder(false);
    },
    [addAdversary]
  );

  const handleOpenCustomBuilder = useCallback(
    () => setShowCustomBuilder(true),
    []
  );
  const handleCloseDetail = useCallback(() => setViewingAdversary(null), []);
  const handleCancel = useCallback(() => onOpenChange(false), [onOpenChange]);

  const canAffordViewing = isQuick
    ? true
    : viewingAdversary
      ? remainingPoints >= (ROLE_POINT_COSTS[viewingAdversary.role] ?? 2)
      : false;

  return {
    mode,
    pcCount,
    setPcCount,
    partyTier,
    setPartyTier,
    difficulty,
    setDifficulty,
    selectedAdversaries,
    search,
    setSearch,
    showSuggestions,
    setShowSuggestions,
    viewingAdversary,
    setViewingAdversary,
    showCustomBuilder,
    setShowCustomBuilder,
    baseBattlePoints,
    modifiedPoints,
    spentPoints,
    remainingPoints,
    isBalanced,
    isOverBudget,
    filteredAdversaries,
    suggestions,
    addAdversary,
    removeAdversary,
    applySuggestion,
    reset,
    handleConfirm,
    handleAddCustomAdversary,
    handleOpenCustomBuilder,
    handleCloseDetail,
    handleCancel,
    canAffordViewing,
    tierFilter,
    setTierFilter,
    roleFilter,
    setRoleFilter,
    clearFilters,
    activeFilters,
  };
}
