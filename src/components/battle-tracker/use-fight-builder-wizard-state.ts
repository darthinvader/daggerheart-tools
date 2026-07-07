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

export interface UseFightBuilderWizardArgs {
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
}

export function useFightBuilderWizardState({
  currentCharacterCount,
  onAddAdversaries,
  onOpenChange,
}: UseFightBuilderWizardArgs): UseFightBuilderWizardResult {
  const [pcCount, setPcCount] = useState(currentCharacterCount || 4);
  const [partyTier, setPartyTier] = useState<'1' | '2' | '3' | '4'>('1');
  const [difficulty, setDifficulty] = useState<DifficultyKey>('standard');
  const [selectedAdversaries, setSelectedAdversaries] = useState<
    SelectedAdversary[]
  >([]);
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [viewingAdversary, setViewingAdversary] = useState<Adversary | null>(
    null
  );
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);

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

  const remainingPoints = modifiedPoints - spentPoints;
  const isBalanced = Math.abs(remainingPoints) <= 1;
  const isOverBudget = remainingPoints < -1;

  const filteredAdversaries = useMemo(() => {
    return ADVERSARIES.filter(adv => {
      const tierMatch = adv.tier === partyTier;
      const searchMatch =
        search === '' ||
        adv.name.toLowerCase().includes(search.toLowerCase()) ||
        adv.role.toLowerCase().includes(search.toLowerCase());
      return tierMatch && searchMatch;
    });
  }, [partyTier, search]);

  const suggestions = useMemo(
    () => getEncounterSuggestions({ partyTier, pcCount }),
    [partyTier, pcCount]
  );

  const addAdversary = useCallback((adversary: Adversary) => {
    setSelectedAdversaries(prev => addAdversarySelection(prev, adversary));
  }, []);

  const removeAdversary = useCallback((name: string) => {
    setSelectedAdversaries(prev => removeAdversarySelection(prev, name));
  }, []);

  const applySuggestion = useCallback((suggestion: EncounterSuggestion) => {
    setSelectedAdversaries(suggestion.adversaries);
    setShowSuggestions(false);
  }, []);

  const reset = useCallback(() => {
    setSelectedAdversaries([]);
    setSearch('');
    setShowSuggestions(true);
  }, []);

  const handleConfirm = useCallback(() => {
    onAddAdversaries(selectedAdversaries);
    setSelectedAdversaries([]);
    onOpenChange(false);
  }, [onAddAdversaries, onOpenChange, selectedAdversaries]);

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

  const canAffordViewing = viewingAdversary
    ? remainingPoints >= (ROLE_POINT_COSTS[viewingAdversary.role] ?? 2)
    : false;

  return {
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
  };
}
