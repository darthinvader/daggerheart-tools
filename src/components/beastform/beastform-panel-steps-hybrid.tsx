import { Check, ChevronLeft, ChevronRight, Sparkles, Zap } from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type {
  BeastformDefinition,
  BeastformFeature,
} from '@/lib/data/beastforms';

import { BeastformCard } from './beastform-panel-card';
import {
  getRegularFormsForTiers,
  HYBRID_CONFIG,
} from './beastform-panel-config';

export function HybridBasesStep({
  config,
  hybridBaseFormIds,
  onToggleBase,
  onBack,
  onNext,
}: {
  config: (typeof HYBRID_CONFIG)[string];
  hybridBaseFormIds: string[];
  onToggleBase: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const baseForms = useMemo(
    () => getRegularFormsForTiers(config.allowedTiers),
    [config.allowedTiers]
  );

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-3">
        <div className="text-muted-foreground mb-3 text-xs">
          Select {config.baseFormCount} base forms ({hybridBaseFormIds.length}/
          {config.baseFormCount} chosen). Extra Stress cost: +
          {config.extraStress}
        </div>
        <div className="space-y-2" role="listbox" aria-label="Base forms">
          {baseForms.map(f => {
            const checked = hybridBaseFormIds.includes(f.id);
            return (
              <BeastformCard
                key={f.id}
                form={f}
                isSelected={checked}
                onSelect={() => onToggleBase(f.id)}
                showCheckmark={checked}
              />
            );
          })}
        </div>
      </div>
      <div className="flex shrink-0 gap-2 border-t px-6 py-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ChevronLeft className="mr-1 size-4" />
          Back
        </Button>
        <Button
          variant="default"
          size="sm"
          disabled={hybridBaseFormIds.length !== config.baseFormCount}
          onClick={onNext}
          className="flex-1 bg-emerald-700 hover:bg-emerald-600"
        >
          Next: Choose Advantages
          <ChevronRight className="ml-1 size-4" />
        </Button>
      </div>
    </>
  );
}

export function HybridPickerStep({
  label,
  config,
  hybridBaseFormIds,
  selectedItems,
  maxItems,
  getItems,
  onToggle,
  onBack,
  onNext,
}: {
  label: string;
  config: (typeof HYBRID_CONFIG)[string];
  hybridBaseFormIds: string[];
  selectedItems: string[];
  maxItems: number;
  getItems: (forms: BeastformDefinition[]) => string[];
  onToggle: (item: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const baseForms = useMemo(
    () =>
      getRegularFormsForTiers(config.allowedTiers).filter(f =>
        hybridBaseFormIds.includes(f.id)
      ),
    [config.allowedTiers, hybridBaseFormIds]
  );
  const items = useMemo(() => getItems(baseForms), [baseForms, getItems]);

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-3">
        <div className="text-muted-foreground mb-3 text-xs">
          {selectedItems.length}/{maxItems} {label.toLowerCase()} selected
        </div>
        <div className="flex flex-wrap gap-2">
          {items.map(item => {
            const checked = selectedItems.includes(item);
            return (
              <Button
                key={item}
                variant={checked ? 'default' : 'outline'}
                size="sm"
                onClick={() => onToggle(item)}
                className={
                  checked
                    ? 'bg-emerald-700 hover:bg-emerald-600'
                    : 'border-emerald-600/40 text-emerald-300'
                }
              >
                {checked && <Check className="mr-1 size-3" />}
                {item}
              </Button>
            );
          })}
        </div>
      </div>
      <div className="flex shrink-0 gap-2 border-t px-6 py-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ChevronLeft className="mr-1 size-4" />
          Back
        </Button>
        <Button
          variant="default"
          size="sm"
          disabled={selectedItems.length !== maxItems}
          onClick={onNext}
          className="flex-1 bg-emerald-700 hover:bg-emerald-600"
        >
          Next: Choose Features
          <ChevronRight className="ml-1 size-4" />
        </Button>
      </div>
    </>
  );
}

export function HybridFeaturesStep({
  config,
  hybridBaseFormIds,
  selectedFeatures,
  maxFeatures,
  onToggle,
  onBack,
  onActivateStress,
  onActivateEvolution,
}: {
  config: (typeof HYBRID_CONFIG)[string];
  hybridBaseFormIds: string[];
  selectedFeatures: BeastformFeature[];
  maxFeatures: number;
  onToggle: (feature: BeastformFeature) => void;
  onBack: () => void;
  onActivateStress: () => void;
  onActivateEvolution: () => void;
}) {
  const baseForms = useMemo(
    () =>
      getRegularFormsForTiers(config.allowedTiers).filter(f =>
        hybridBaseFormIds.includes(f.id)
      ),
    [config.allowedTiers, hybridBaseFormIds]
  );
  const allFeatures = useMemo(() => {
    const seen = new Set<string>();
    const result: BeastformFeature[] = [];
    for (const form of baseForms) {
      for (const feat of form.features) {
        if (!seen.has(feat.name)) {
          seen.add(feat.name);
          result.push(feat);
        }
      }
    }
    return result;
  }, [baseForms]);

  const isComplete = selectedFeatures.length === maxFeatures;

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-3">
        <div className="text-muted-foreground mb-3 text-xs">
          {selectedFeatures.length}/{maxFeatures} features selected
        </div>
        <div className="space-y-2">
          {allFeatures.map(feat => {
            const checked = selectedFeatures.some(f => f.name === feat.name);
            return (
              <Card
                key={feat.name}
                className={`cursor-pointer transition-colors ${
                  checked
                    ? 'border-emerald-500 bg-emerald-950/30'
                    : 'hover:border-emerald-500/30 hover:bg-emerald-950/10'
                }`}
                onClick={() => onToggle(feat)}
                role="option"
                aria-selected={checked}
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggle(feat);
                  }
                }}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-2">
                    {checked && (
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    )}
                    <div className="text-xs">
                      <span className="font-medium text-emerald-400">
                        {feat.name}:
                      </span>{' '}
                      <span className="text-muted-foreground">
                        {feat.description}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
      <div className="flex shrink-0 gap-2 border-t px-6 py-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ChevronLeft className="mr-1 size-4" />
          Back
        </Button>
        {isComplete && (
          <>
            <Button
              variant="default"
              size="sm"
              onClick={onActivateStress}
              className="flex-1 bg-emerald-700 hover:bg-emerald-600"
            >
              <Zap className="mr-1 size-4" />
              Mark Stress (+{config.extraStress})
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
