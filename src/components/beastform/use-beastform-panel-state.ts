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

  const formsByTier = availableForms.reduce<
    Record<number, BeastformDefinition[]>
  >((acc, form) => {
    (acc[form.tier] ??= []).push(form);
    return acc;
  }, {});

  function resetState() {
    setSelectedFormId(null);
    setStep('select-form');
    setEvolvedBaseFormId(null);
    setHybridBaseFormIds([]);
    setSelectedAdvantages([]);
    setSelectedFeatures([]);
  }

  function handleOpen() {
    setIsOpen(true);
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
    if (!open) resetState();
  }

  function buildSpecialConfig(): SpecialFormConfig | undefined {
    if (selectedFormId && isEvolvedForm(selectedFormId) && evolvedBaseFormId) {
      return { evolvedBaseFormId };
    }
    if (selectedFormId && isHybridForm(selectedFormId)) {
      return { hybridBaseFormIds, selectedAdvantages, selectedFeatures };
    }
    return undefined;
  }

  function handleActivateStress() {
    if (!selectedFormId) return;
    onActivateWithStress(selectedFormId, buildSpecialConfig());
    setIsOpen(false);
    resetState();
  }

  function handleActivateEvolution(trait: CharacterTrait) {
    if (!selectedFormId) return;
    onActivateWithEvolution(selectedFormId, trait, buildSpecialConfig());
    setIsOpen(false);
    resetState();
  }

  function handleFormSelect(formId: string) {
    setSelectedFormId(formId);
    setEvolvedBaseFormId(null);
    setHybridBaseFormIds([]);
    setSelectedAdvantages([]);
    setSelectedFeatures([]);
  }

  function handleConfigure() {
    if (!selectedFormId) return;
    const nextStep = CONFIGURE_STEP_MAP[selectedFormId];
    if (nextStep) setStep(nextStep);
  }

  function handleSetStep(nextStep: PanelStep) {
    // Clear downstream state when navigating backward
    if (nextStep === 'select-form') {
      setHybridBaseFormIds([]);
    } else if (nextStep === 'hybrid-bases') {
      setSelectedAdvantages([]);
    } else if (nextStep === 'hybrid-advantages') {
      setSelectedAdvantages([]);
      setSelectedFeatures([]);
    } else if (nextStep === 'hybrid-features') {
      setSelectedFeatures([]);
    }
    setStep(nextStep);
  }

  function handleToggleHybridBase(id: string) {
    const max = selectedFormId
      ? (HYBRID_CONFIG[selectedFormId]?.baseFormCount ?? 0)
      : 0;
    setHybridBaseFormIds(prev => toggleInList(prev, id, max));
  }

  function handleToggleAdvantage(item: string) {
    const max = selectedFormId
      ? (HYBRID_CONFIG[selectedFormId]?.advantageCount ?? 0)
      : 0;
    setSelectedAdvantages(prev => toggleInList(prev, item, max));
  }

  function handleToggleFeature(feature: BeastformFeature) {
    const max = selectedFormId
      ? (HYBRID_CONFIG[selectedFormId]?.featureCount ?? 0)
      : 0;
    setSelectedFeatures(prev =>
      toggleInList(prev, feature, max, (a, b) => a.name === b.name)
    );
  }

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
    setEvolvedBaseFormId,
  };
}
