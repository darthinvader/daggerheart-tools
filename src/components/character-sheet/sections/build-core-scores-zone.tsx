import { useMemo } from 'react';

import type { CoreScoresState } from '@/components/core-scores';
import type { CoreScoresAutoContext } from '@/components/core-scores/core-scores-display';
import { LabeledCounter } from '@/components/shared/labeled-counter';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { SmartTooltip } from '@/components/ui/smart-tooltip';

function computeAutoEvasion(ctx: CoreScoresAutoContext): number {
  return (
    (ctx.classEvasion ?? 10) +
    (ctx.armorEvasionModifier ?? 0) +
    (ctx.equipmentEvasionModifier ?? 0) +
    (ctx.bonusEvasionModifier ?? 0) +
    (ctx.beastformEvasionModifier ?? 0)
  );
}

/** Inline evasion and proficiency editor for Stats build. */
export function BuildCoreScoresZone({
  scores,
  onChange,
  autoContext,
}: {
  scores: CoreScoresState;
  onChange: (scores: CoreScoresState) => void;
  autoContext?: CoreScoresAutoContext;
}) {
  const autoEvasion = useMemo(
    () => computeAutoEvasion(autoContext ?? {}),
    [autoContext]
  );
  const hasAutoContext = Boolean(autoContext);
  const isAutoEvasion = hasAutoContext && (scores.autoCalculateEvasion ?? true);

  const handleAutoToggle = () => {
    const newAutoValue = !(scores.autoCalculateEvasion ?? true);
    onChange({
      ...scores,
      autoCalculateEvasion: newAutoValue,
      evasion: newAutoValue ? autoEvasion : scores.evasion,
    });
  };

  return (
    <div className="space-y-6">
      {hasAutoContext ? (
        <div className="bg-muted/50 flex flex-wrap gap-4 rounded-lg border p-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="build-auto-evasion"
              checked={scores.autoCalculateEvasion ?? true}
              onCheckedChange={handleAutoToggle}
            />
            <SmartTooltip
              content={`Auto Evasion: ${autoEvasion} (class base + armor modifier)`}
            >
              <Label htmlFor="build-auto-evasion" className="cursor-pointer">
                Auto Evasion
              </Label>
            </SmartTooltip>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap justify-center gap-8">
        <LabeledCounter
          label={`Evasion${isAutoEvasion ? ' (auto)' : ''}`}
          value={isAutoEvasion ? autoEvasion : scores.evasion}
          onChange={
            isAutoEvasion
              ? () => {}
              : val => onChange({ ...scores, evasion: val })
          }
          min={0}
          orientation="vertical"
        />
        <LabeledCounter
          label="Proficiency"
          value={scores.proficiency}
          onChange={val => onChange({ ...scores, proficiency: val })}
          min={0}
          orientation="vertical"
        />
      </div>
    </div>
  );
}
