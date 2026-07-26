import { useState } from 'react';

import type { SpecialFormConfig } from '@/hooks/use-beastform';
import type { CharacterTrait } from '@/lib/character-stats-engine/types';
import type {
  BeastformDefinition,
  BeastformFeature,
} from '@/lib/data/beastforms';

import {
  type BeastformPanelProps,
  CONFIGURE_STEP_MAP,
  HYBRID_CONFIG,
  isEvolvedForm,
  isHybridForm,
  type PanelStep,
  toggleInList,
} from './beastform-panel-config';

interface PanelSetters {
  setSelectedFormId: (id: string | null) => void;
  setStep: (step: PanelStep) => void;
  setEvolvedBaseFormId: (id: string | null) => void;
  setHybridBaseFormIds: (ids: string[]) => void;
  setSelectedAdvantages: (ids: string[]) => void;
  setSelectedFeatures: (features: BeastformFeature[]) => void;
}

interface SpecialConfigState {
  selectedFormId: string | null;
  evolvedBaseFormId: string | null;
  hybridBaseFormIds: string[];
  selectedAdvantages: string[];
  selectedFeatures: BeastformFeature[];
}

function groupFormsByTier(availableForms: BeastformDefinition[]) {
  return availableForms.reduce<Record<number, BeastformDefinition[]>>(
    (acc, form) => {
      (acc[form.tier] ??= []).push(form);
      return acc;
    },
    {}
  );
}

function resetPanelState(setters: PanelSetters) {
  setters.setSelectedFormId(null);
  setters.setStep('select-form');
  setters.setEvolvedBaseFormId(null);
  setters.setHybridBaseFormIds([]);
  setters.setSelectedAdvantages([]);
  setters.setSelectedFeatures([]);
}

function buildSpecialConfig(
  state: SpecialConfigState
): SpecialFormConfig | undefined {
  const { selectedFormId } = state;
  if (selectedFormId && isEvolvedForm(selectedFormId)) {
    return state.evolvedBaseFormId
      ? { evolvedBaseFormId: state.evolvedBaseFormId }
      : undefined;
  }
  if (selectedFormId && isHybridForm(selectedFormId)) {
    return {
      hybridBaseFormIds: state.hybridBaseFormIds,
      selectedAdvantages: state.selectedAdvantages,
      selectedFeatures: state.selectedFeatures,
    };
  }
  return undefined;
}

// Clear downstream state when navigating backward
const STEP_CLEANUPS: Partial<Record<PanelStep, (s: PanelSetters) => void>> = {
  'select-form': s => s.setHybridBaseFormIds([]),
  'hybrid-bases': s => s.setSelectedAdvantages([]),
  'hybrid-advantages': s => {
    s.setSelectedAdvantages([]);
    s.setSelectedFeatures([]);
  },
  'hybrid-features': s => s.setSelectedFeatures([]),
};

function hybridLimit(
  selectedFormId: string | null,
  field: 'baseFormCount' | 'advantageCount' | 'featureCount'
): number {
  return selectedFormId ? (HYBRID_CONFIG[selectedFormId]?.[field] ?? 0) : 0;
}

interface PanelHandlerDeps extends PanelSetters, SpecialConfigState {
  setIsOpen: (open: boolean) => void;
  setHybridBaseFormIdsUpdater: (updater: (prev: string[]) => string[]) => void;
  setSelectedAdvantagesUpdater: (updater: (prev: string[]) => string[]) => void;
  setSelectedFeaturesUpdater: (
    updater: (prev: BeastformFeature[]) => BeastformFeature[]
  ) => void;
  onActivateWithStress: BeastformPanelProps['onActivateWithStress'];
  onActivateWithEvolution: BeastformPanelProps['onActivateWithEvolution'];
}

function createPanelHandlers(deps: PanelHandlerDeps) {
  const { selectedFormId } = deps;

  function handleOpen() {
    deps.setIsOpen(true);
  }

  function handleOpenChange(open: boolean) {
    deps.setIsOpen(open);
    if (!open) resetPanelState(deps);
  }

  function handleFormSelect(formId: string) {
    deps.setSelectedFormId(formId);
    deps.setEvolvedBaseFormId(null);
    deps.setHybridBaseFormIds([]);
    deps.setSelectedAdvantages([]);
    deps.setSelectedFeatures([]);
  }

  function handleConfigure() {
    if (!selectedFormId) return;
    const nextStep = CONFIGURE_STEP_MAP[selectedFormId];
    if (nextStep) deps.setStep(nextStep);
  }

  function handleSetStep(nextStep: PanelStep) {
    STEP_CLEANUPS[nextStep]?.(deps);
    deps.setStep(nextStep);
  }

  function handleActivateStress() {
    if (!selectedFormId) return;
    deps.onActivateWithStress(selectedFormId, buildSpecialConfig(deps));
    deps.setIsOpen(false);
    resetPanelState(deps);
  }

  function handleActivateEvolution(trait: CharacterTrait) {
    if (!selectedFormId) return;
    deps.onActivateWithEvolution(
      selectedFormId,
      trait,
      buildSpecialConfig(deps)
    );
    deps.setIsOpen(false);
    resetPanelState(deps);
  }

  function handleToggleHybridBase(id: string) {
    const max = hybridLimit(selectedFormId, 'baseFormCount');
    deps.setHybridBaseFormIdsUpdater(prev => toggleInList(prev, id, max));
  }

  function handleToggleAdvantage(item: string) {
    const max = hybridLimit(selectedFormId, 'advantageCount');
    deps.setSelectedAdvantagesUpdater(prev => toggleInList(prev, item, max));
  }

  function handleToggleFeature(feature: BeastformFeature) {
    const max = hybridLimit(selectedFormId, 'featureCount');
    deps.setSelectedFeaturesUpdater(prev =>
      toggleInList(prev, feature, max, (a, b) => a.name === b.name)
    );
  }

  return {
    handleOpen,
    handleOpenChange,
    handleFormSelect,
    handleConfigure,
    handleSetStep,
    handleActivateStress,
    handleActivateEvolution,
    handleToggleHybridBase,
    handleToggleAdvantage,
    handleToggleFeature,
  };
}

export function useBeastformPanelState(
  availableForms: BeastformDefinition[],
  onActivateWithStress: BeastformPanelProps['onActivateWithStress'],
  onActivateWithEvolution: BeastformPanelProps['onActivateWithEvolution']
) {
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [step, setStep] = useState<PanelStep>('select-form');
  const [isOpen, setIsOpen] = useState(false);
  const [evolvedBaseFormId, setEvolvedBaseFormId] = useState<string | null>(
    null
  );
  const [hybridBaseFormIds, setHybridBaseFormIds] = useState<string[]>([]);
  const [selectedAdvantages, setSelectedAdvantages] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<BeastformFeature[]>(
    []
  );

  const selectedForm = availableForms.find(f => f.id === selectedFormId);
  const formsByTier = groupFormsByTier(availableForms);

  const handlers = createPanelHandlers({
    selectedFormId,
    evolvedBaseFormId,
    hybridBaseFormIds,
    selectedAdvantages,
    selectedFeatures,
    setSelectedFormId,
    setStep,
    setIsOpen,
    setEvolvedBaseFormId,
    setHybridBaseFormIds,
    setSelectedAdvantages,
    setSelectedFeatures,
    setHybridBaseFormIdsUpdater: setHybridBaseFormIds,
    setSelectedAdvantagesUpdater: setSelectedAdvantages,
    setSelectedFeaturesUpdater: setSelectedFeatures,
    onActivateWithStress,
    onActivateWithEvolution,
  });

  return {
    selectedFormId,
    step,
    isOpen,
    selectedForm,
    formsByTier,
    evolvedBaseFormId,
    hybridBaseFormIds,
    selectedAdvantages,
    selectedFeatures,
    ...handlers,
    setEvolvedBaseFormId,
  };
}
