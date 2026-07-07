import { ChevronLeft, ChevronRight, Sparkles, Zap } from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
  CHARACTER_TRAITS,
  type CharacterTrait,
} from '@/lib/character-stats-engine/types';
import type { BeastformDefinition } from '@/lib/data/beastforms';

import { BeastformCard } from './beastform-panel-card';
import {
  EVOLVED_CONFIG,
  getRegularFormsForTiers,
  isSpecialForm,
} from './beastform-panel-config';

export function SelectFormStep({
  formsByTier,
  selectedFormId,
  onSelectForm,
  onConfigure,
  onActivateStress,
  onActivateEvolution,
}: {
  formsByTier: Record<number, BeastformDefinition[]>;
  selectedFormId: string | null;
  onSelectForm: (id: string) => void;
  onConfigure: () => void;
  onActivateStress: () => void;
  onActivateEvolution: () => void;
}) {
  const selectedForm =
    selectedFormId &&
    Object.values(formsByTier)
      .flat()
      .find(f => f.id === selectedFormId);

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-3">
        {Object.entries(formsByTier)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([tier, forms]) => (
            <div key={tier} className="mb-4 last:mb-0">
              <h4 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
                Tier {tier}
              </h4>
              <div
                className="space-y-2"
                role="listbox"
                aria-label={`Tier ${tier} beastforms`}
              >
                {forms.map(form => (
                  <BeastformCard
                    key={form.id}
                    form={form}
                    isSelected={selectedFormId === form.id}
                    onSelect={() => onSelectForm(form.id)}
                    isSpecial={isSpecialForm(form.id)}
                  />
                ))}
              </div>
            </div>
          ))}
      </div>

      {selectedForm && (
        <div className="flex shrink-0 gap-2 border-t px-6 py-3">
          {isSpecialForm(selectedForm.id) ? (
            <Button
              variant="default"
              size="sm"
              onClick={onConfigure}
              className="flex-1 bg-emerald-700 hover:bg-emerald-600"
            >
              Configure {selectedForm.name}
              <ChevronRight className="ml-1 size-4" />
            </Button>
          ) : (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={onActivateStress}
                className="flex-1 bg-emerald-700 hover:bg-emerald-600"
              >
                <Zap className="mr-1 size-4" />
                Mark Stress
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onActivateEvolution}
                className="flex-1 border-amber-500/50 text-amber-600 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/50"
              >
                <Sparkles className="mr-1 size-4" />
                Evolution (3 Hope)
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );
}

export function EvolutionTraitStep({
  formName,
  onSelectTrait,
  onBack,
}: {
  formName: string;
  onSelectTrait: (trait: CharacterTrait) => void;
  onBack: () => void;
}) {
  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-3">
        <p className="text-muted-foreground mb-3 text-sm">
          Choose a trait to gain +1 while in <strong>{formName}</strong> form
          (Evolution bonus):
        </p>
        <div className="grid grid-cols-2 gap-2">
          {CHARACTER_TRAITS.map(trait => (
            <Button
              key={trait}
              variant="outline"
              size="sm"
              onClick={() => onSelectTrait(trait)}
              className="justify-start"
            >
              <Sparkles className="mr-1.5 size-3.5 text-amber-500 dark:text-amber-400" />
              +1 {trait}
            </Button>
          ))}
        </div>
      </div>
      <div className="shrink-0 border-t px-6 py-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="w-full">
          <ChevronLeft className="mr-1 size-4" />
          Back
        </Button>
      </div>
    </>
  );
}

export function EvolvedBaseStep({
  formId,
  evolvedBaseFormId,
  onSelectBase,
  onBack,
  onActivateStress,
  onActivateEvolution,
}: {
  formId: string;
  evolvedBaseFormId: string | null;
  onSelectBase: (id: string) => void;
  onBack: () => void;
  onActivateStress: () => void;
  onActivateEvolution: () => void;
}) {
  const cfg = EVOLVED_CONFIG[formId];
  const baseForms = useMemo(
    () => getRegularFormsForTiers(cfg.allowedTiers),
    [cfg.allowedTiers]
  );
  const baseForm = baseForms.find(f => f.id === evolvedBaseFormId);

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-3">
        <div className="mb-3 rounded-md border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
          <strong>Evolution bonuses:</strong> +{cfg.damageBonus} damage, +
          {cfg.traitBonus} trait bonus, +{cfg.evasionBonus} Evasion
          {cfg.dieSizeUp && ', damage die size +1'}
        </div>
        <div className="space-y-2" role="listbox" aria-label="Base forms">
          {baseForms.map(f => (
            <BeastformCard
              key={f.id}
              form={f}
              isSelected={evolvedBaseFormId === f.id}
              onSelect={() => onSelectBase(f.id)}
            />
          ))}
        </div>
      </div>
      <div className="flex shrink-0 gap-2 border-t px-6 py-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ChevronLeft className="mr-1 size-4" />
          Back
        </Button>
        {baseForm && (
          <>
            <Button
              variant="default"
              size="sm"
              onClick={onActivateStress}
              className="flex-1 bg-emerald-700 hover:bg-emerald-600"
            >
              <Zap className="mr-1 size-4" />
              Mark Stress
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onActivateEvolution}
              className="flex-1 border-amber-500/50 text-amber-600 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/50"
            >
              <Sparkles className="mr-1 size-4" />
              Evolution
            </Button>
          </>
        )}
      </div>
    </>
  );
}
