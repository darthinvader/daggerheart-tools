import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { DomainCard } from '@/lib/schemas/domains';
import type {
  LoadoutMode,
  LoadoutRules,
  LoadoutSelection,
} from '@/lib/schemas/loadout';
import { getLoadoutRulesForLevel } from '@/lib/schemas/loadout';

import {
  type CardFiltersState,
  createDefaultFilters,
} from './card-filters-utils';
import { ALL_DOMAIN_NAMES, getAvailableCards } from './loadout-utils';
import { useCardHandlers } from './use-card-handlers';
import { useDomainModeHandlers } from './use-domain-mode-handlers';
import {
  useLoadoutCardState,
  useMaxActiveCards,
} from './use-loadout-card-state';

interface UseLoadoutStateProps {
  value?: LoadoutSelection;
  onChange?: (selection: LoadoutSelection) => void;
  onComplete?: (selection: LoadoutSelection) => void;
  classDomains: string[];
  /** Character level (1-10) for accurate domain card restrictions per SRD */
  level: number;
  campaignHomebrewCards?: DomainCard[];
  /** When set, max active slot count is controlled by the parent (e.g. domain studio model). */
  maxActiveCards?: number;
  onChangeMaxActiveCards?: (delta: number) => void;
  /** Force the level cap (no "show higher level cards" escape) — starter creation. */
  lockMaxCardLevel?: boolean;
}

export function useLoadoutState({
  value,
  onChange,
  onComplete,
  classDomains,
  level,
  campaignHomebrewCards = [],
  maxActiveCards: maxActiveCardsProp,
  onChangeMaxActiveCards: onChangeMaxActiveCardsProp,
  lockMaxCardLevel = false,
}: UseLoadoutStateProps) {
  // Per SRD: "You cannot acquire a domain card with a level higher than your PC's"
  const baseRules: LoadoutRules = getLoadoutRulesForLevel(level);
  const {
    mode,
    setMode,
    activeCards,
    setActiveCards,
    vaultCards,
    setVaultCards,
    homebrewCards,
    setHomebrewCards,
    activeCardNames,
    vaultCardNames,
    isVaultFull,
  } = useLoadoutCardState({ initialValue: value, rules: baseRules });

  const {
    maxActiveCards: internalMax,
    handleChangeMaxActiveCards: internalMaxChange,
  } = useMaxActiveCards({
    baseMaxCards: baseRules.maxActiveCards,
    currentActiveCount: activeCards.length,
  });
  const maxActiveCards = maxActiveCardsProp ?? internalMax;
  const handleChangeMaxActiveCards =
    onChangeMaxActiveCardsProp ?? internalMaxChange;
  const rules: LoadoutRules = useMemo(
    () => ({ ...baseRules, maxActiveCards }),
    [baseRules, maxActiveCards]
  );

  const [selectedDomains, setSelectedDomains] = useState<string[]>(
    mode === 'class-domains' ? classDomains : ALL_DOMAIN_NAMES
  );
  const [cardFilters, setCardFilters] = useState<CardFiltersState>(() =>
    createDefaultFilters(baseRules.maxCardLevel)
  );

  const stateRef = useRef({ mode, activeCards, vaultCards, homebrewCards });
  useEffect(() => {
    stateRef.current = { mode, activeCards, vaultCards, homebrewCards };
  }, [mode, activeCards, vaultCards, homebrewCards]);

  const notifyChange = useCallback(
    (updates: Partial<LoadoutSelection>) =>
      onChange?.({
        ...stateRef.current,
        classDomains,
        expandedDomainAccess: stateRef.current.mode === 'all-domains',
        creationComplete: false,
        ...updates,
      }),
    [classDomains, onChange]
  );

  const effectiveMaxCardLevel =
    !lockMaxCardLevel && cardFilters.showHigherLevelCards
      ? 10
      : rules.maxCardLevel;
  const usesExtraDomains = selectedDomains.some(
    domain => !classDomains.includes(domain)
  );
  const cardPoolMode: LoadoutMode =
    mode === 'all-domains' || usesExtraDomains ? 'all-domains' : mode;
  const availableCards = useMemo(
    () =>
      getAvailableCards(
        cardPoolMode,
        classDomains,
        effectiveMaxCardLevel,
        selectedDomains,
        homebrewCards,
        campaignHomebrewCards
      ),
    [
      cardPoolMode,
      classDomains,
      effectiveMaxCardLevel,
      selectedDomains,
      homebrewCards,
      campaignHomebrewCards,
    ]
  );

  const isActiveFull = activeCards.length >= maxActiveCards;

  const domainModeHandlers = useDomainModeHandlers({
    mode,
    classDomains,
    setMode,
    setSelectedDomains,
    notifyChange,
  });
  const cardHandlers = useCardHandlers({
    activeCards,
    vaultCards,
    homebrewCards,
    activeCardNames,
    vaultCardNames,
    rules,
    setActiveCards,
    setVaultCards,
    setHomebrewCards,
    notifyChange,
  });

  const handleComplete = useCallback(() => {
    onComplete?.({
      mode,
      activeCards,
      vaultCards,
      homebrewCards,
      classDomains,
      expandedDomainAccess: mode === 'all-domains',
      creationComplete: true,
    });
  }, [mode, activeCards, vaultCards, homebrewCards, classDomains, onComplete]);

  const domainsToShow =
    mode === 'class-domains' ? classDomains : ALL_DOMAIN_NAMES;

  return {
    mode,
    activeCards,
    vaultCards,
    homebrewCards,
    selectedDomains,
    availableCards,
    rules,
    domainsToShow,
    activeCardNames,
    vaultCardNames,
    isActiveFull,
    isVaultFull,
    cardFilters,
    setCardFilters,
    ...domainModeHandlers,
    ...cardHandlers,
    handleChangeMaxActiveCards,
    handleComplete,
  };
}
