import type { CharacterTrait } from '@/lib/character-stats-engine/types';
import type {
  BeastformDefinition,
  BeastformFeature,
} from '@/lib/data/beastforms';

import {
  getEvolutionBackStep,
  HYBRID_CONFIG,
  type PanelStep,
} from './beastform-panel-config';
import {
  HybridBasesStep,
  HybridFeaturesStep,
  HybridPickerStep,
} from './beastform-panel-steps-hybrid';
import {
  EvolutionTraitStep,
  EvolvedBaseStep,
  SelectFormStep,
} from './beastform-panel-steps-select';

export { BeastformTriggerButtons } from './beastform-panel-trigger';

export function BeastformStepContent({
  step,
  selectedFormId,
  selectedForm,
  formsByTier,
  evolvedBaseFormId,
  hybridBaseFormIds,
  selectedAdvantages,
  selectedFeatures,
  onSelectForm,
  onConfigure,
  onActivateStress,
  onActivateEvolution,
  onSelectEvolvedBase,
  onToggleHybridBase,
  onToggleAdvantage,
  onToggleFeature,
  onSetStep,
}: {
  step: PanelStep;
  selectedFormId: string | null;
  selectedForm: BeastformDefinition | undefined;
  formsByTier: Record<number, BeastformDefinition[]>;
  evolvedBaseFormId: string | null;
  hybridBaseFormIds: string[];
  selectedAdvantages: string[];
  selectedFeatures: BeastformFeature[];
  onSelectForm: (id: string) => void;
  onConfigure: () => void;
  onActivateStress: () => void;
  onActivateEvolution: (trait: CharacterTrait) => void;
  onSelectEvolvedBase: (id: string) => void;
  onToggleHybridBase: (id: string) => void;
  onToggleAdvantage: (item: string) => void;
  onToggleFeature: (feature: BeastformFeature) => void;
  onSetStep: (step: PanelStep) => void;
}) {
  const hybridCfg = selectedFormId ? HYBRID_CONFIG[selectedFormId] : undefined;

  switch (step) {
    case 'select-form':
      return (
        <SelectFormStep
          formsByTier={formsByTier}
          selectedFormId={selectedFormId}
          onSelectForm={onSelectForm}
          onConfigure={onConfigure}
          onActivateStress={onActivateStress}
          onActivateEvolution={() => onSetStep('evolution-trait')}
        />
      );

    case 'evolved-base':
      if (!selectedFormId) return null;
      return (
        <EvolvedBaseStep
          formId={selectedFormId}
          evolvedBaseFormId={evolvedBaseFormId}
          onSelectBase={onSelectEvolvedBase}
          onBack={() => onSetStep('select-form')}
          onActivateStress={onActivateStress}
          onActivateEvolution={() => onSetStep('evolution-trait')}
        />
      );

    case 'hybrid-bases':
      if (!hybridCfg) return null;
      return (
        <HybridBasesStep
          config={hybridCfg}
          hybridBaseFormIds={hybridBaseFormIds}
          onToggleBase={onToggleHybridBase}
          onBack={() => onSetStep('select-form')}
          onNext={() => onSetStep('hybrid-advantages')}
        />
      );

    case 'hybrid-advantages':
      if (!hybridCfg) return null;
      return (
        <HybridPickerStep
          label="Advantages"
          config={hybridCfg}
          hybridBaseFormIds={hybridBaseFormIds}
          selectedItems={selectedAdvantages}
          maxItems={hybridCfg.advantageCount}
          getItems={forms => [...new Set(forms.flatMap(f => f.advantages))]}
          onToggle={onToggleAdvantage}
          onBack={() => onSetStep('hybrid-bases')}
          onNext={() => onSetStep('hybrid-features')}
        />
      );

    case 'hybrid-features':
      if (!hybridCfg) return null;
      return (
        <HybridFeaturesStep
          config={hybridCfg}
          hybridBaseFormIds={hybridBaseFormIds}
          selectedFeatures={selectedFeatures}
          maxFeatures={hybridCfg.featureCount}
          onToggle={onToggleFeature}
          onBack={() => onSetStep('hybrid-advantages')}
          onActivateStress={onActivateStress}
          onActivateEvolution={() => onSetStep('evolution-trait')}
        />
      );

    case 'evolution-trait':
      if (!selectedForm) return null;
      return (
        <EvolutionTraitStep
          formName={selectedForm.name}
          onSelectTrait={onActivateEvolution}
          onBack={() => onSetStep(getEvolutionBackStep(selectedFormId))}
        />
      );
  }
}
