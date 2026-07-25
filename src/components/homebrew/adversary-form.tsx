/**
 * Homebrew Adversary Form
 *
 * Form for creating and editing homebrew adversaries.
 */
import { useCallback, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { lintAdversaryBalance } from '@/lib/homebrew/balance-lint';
import type { AdversaryTierStats } from '@/lib/homebrew/guidance';
import { parseTierNumber } from '@/lib/homebrew/guidance';
import { lintKeyTermFields } from '@/lib/homebrew/key-terms-lint';
import type { HomebrewAdversary } from '@/lib/schemas/homebrew';
import { createDefaultAdversaryContent } from '@/lib/schemas/homebrew';

import {
  AdversaryAttackSection,
  AdversaryBasicInfoSection,
  AdversaryCombatStatsSection,
  AdversaryExperiencesSection,
  AdversaryFeaturesSection,
  AdversaryTagsSection,
  ATTACK_NAMES,
} from './adversary-form-sections';
import {
  validateDamageFormat,
  validateModifierFormat,
  validateThresholds,
} from './adversary-validation';
import { GuidancePanel } from './guidance-panel';
import { AdversaryTierBaseline } from './tier-baseline-card';
import { useAdversaryFormState } from './use-adversary-form-state';
import { useThresholdHandlers } from './use-threshold-handlers';

function getInitialAttackNameMode(attackName?: string): 'preset' | 'custom' {
  if (
    attackName &&
    !ATTACK_NAMES.includes(attackName as (typeof ATTACK_NAMES)[number])
  ) {
    return 'custom';
  }
  return 'preset';
}

interface FormActionsProps {
  onCancel: () => void;
  isSubmitting: boolean;
  hasErrors: boolean;
}

function FormActions({ onCancel, isSubmitting, hasErrors }: FormActionsProps) {
  return (
    <div className="flex justify-end gap-2 pt-4">
      <Button type="button" variant="outline" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={isSubmitting || hasErrors}>
        {isSubmitting ? 'Saving...' : 'Save Adversary'}
      </Button>
    </div>
  );
}

interface AdversaryFormProps {
  initialData?: HomebrewAdversary['content'];
  onSubmit: (data: HomebrewAdversary['content']) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  /** False when the host renders its own footer actions (inline panel). */
  showActions?: boolean;
}

export function AdversaryForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  showActions = true,
}: AdversaryFormProps) {
  const [formData, setFormData] = useState(
    initialData ?? createDefaultAdversaryContent()
  );

  const {
    featureState,
    experienceState,
    tagState,
    buildFeaturesContent,
    getExperiencesContent,
  } = useAdversaryFormState({
    initialFeatures: initialData?.features,
    initialExperiences: initialData?.experiences,
    initialTags: initialData?.tags,
  });

  const [attackNameMode, setAttackNameMode] = useState<'preset' | 'custom'>(
    () => getInitialAttackNameMode(initialData?.attack.name)
  );

  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    const thresholdError = validateThresholds(formData.thresholds);
    if (thresholdError) errors.majorThreshold = thresholdError;
    const modifierError = validateModifierFormat(
      String(formData.attack.modifier)
    );
    if (modifierError) errors.modifier = modifierError;
    const damageError = validateDamageFormat(formData.attack.damage);
    if (damageError) errors.damage = damageError;
    return errors;
  }, [formData.thresholds, formData.attack.modifier, formData.attack.damage]);

  const hasValidationErrors = Object.keys(validationErrors).length > 0;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (hasValidationErrors) return;

      const content: HomebrewAdversary['content'] = {
        ...formData,
        features: buildFeaturesContent(),
        experiences: getExperiencesContent(),
        tags: tagState.tags,
      };

      onSubmit(content);
    },
    [
      formData,
      buildFeaturesContent,
      getExperiencesContent,
      tagState.tags,
      onSubmit,
      hasValidationErrors,
    ]
  );

  // Threshold handlers using extracted hook
  const { updateThreshold, getThresholdValue, getMassiveThreshold } =
    useThresholdHandlers({
      setFormData,
      getThresholds: data => data.thresholds,
    });

  const balanceIssues = useMemo(() => {
    const t = formData.thresholds;
    const thresholdNumbers =
      typeof t === 'object' && t !== null
        ? { major: t.major ?? null, severe: t.severe ?? null }
        : { major: null, severe: null };
    const parsedModifier = parseInt(String(formData.attack.modifier), 10);
    return lintAdversaryBalance({
      tier: formData.tier,
      role: formData.role,
      difficulty: formData.difficulty,
      majorThreshold: thresholdNumbers.major,
      severeThreshold: thresholdNumbers.severe,
      hitPoints: formData.hp,
      stress: formData.stress,
      attackModifier: Number.isNaN(parsedModifier) ? null : parsedModifier,
      damageDice: formData.attack.damage,
      features: featureState.features.map(f => ({
        name: f.name,
        type: f.type,
        text: f.description,
      })),
    });
  }, [
    formData.tier,
    formData.role,
    formData.difficulty,
    formData.thresholds,
    formData.hp,
    formData.stress,
    formData.attack.modifier,
    formData.attack.damage,
    featureState.features,
  ]);

  const termIssues = useMemo(
    () =>
      lintKeyTermFields({
        name: formData.name,
        description: formData.description,
        motives: formData.motivesAndTactics,
        features: featureState.features
          .map(f => `${f.name} ${f.description}`)
          .join('\n'),
      }),
    [
      formData.name,
      formData.description,
      formData.motivesAndTactics,
      featureState.features,
    ]
  );

  // Stamp the SRD tier baseline into the form; damage stays the author's.
  const applyBaseline = useCallback((stats: AdversaryTierStats) => {
    setFormData(prev => ({
      ...prev,
      difficulty: stats.difficulty,
      thresholds:
        typeof prev.thresholds === 'object' && prev.thresholds !== null
          ? {
              ...prev.thresholds,
              major: stats.majorThreshold,
              severe: stats.severeThreshold,
            }
          : {
              major: stats.majorThreshold,
              severe: stats.severeThreshold,
              massive: null,
            },
      attack: { ...prev.attack, modifier: `+${stats.attackModifier}` },
    }));
  }, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pr-1">
        <div className="space-y-4">
          <GuidancePanel
            contentType="adversary"
            issues={balanceIssues}
            termIssues={termIssues}
            baselineSlot={
              <AdversaryTierBaseline
                tier={parseTierNumber(formData.tier)}
                onApply={applyBaseline}
              />
            }
          />

          <AdversaryBasicInfoSection
            formData={formData}
            setFormData={setFormData}
          />

          <AdversaryCombatStatsSection
            formData={formData}
            setFormData={setFormData}
            updateThreshold={updateThreshold}
            getThresholdValue={getThresholdValue}
            getMassiveThreshold={getMassiveThreshold}
            thresholdError={validationErrors.majorThreshold}
          />

          <AdversaryAttackSection
            formData={formData}
            setFormData={setFormData}
            attackNameMode={attackNameMode}
            setAttackNameMode={setAttackNameMode}
            modifierError={validationErrors.modifier}
            damageError={validationErrors.damage}
          />

          <AdversaryFeaturesSection {...featureState} />

          <AdversaryExperiencesSection {...experienceState} />

          <AdversaryTagsSection {...tagState} />
        </div>
      </div>

      {showActions && (
        <FormActions
          onCancel={onCancel}
          isSubmitting={isSubmitting}
          hasErrors={hasValidationErrors}
        />
      )}
    </form>
  );
}
