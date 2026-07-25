/**
 * TierBaselineCard — SRD stat baseline for the selected tier, with an
 * optional "apply" action that lets the author stamp the baseline values
 * into the form. Used by the adversary and environment forms.
 */
import { Wand2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { AdversaryTierStats, TierNumber } from '@/lib/homebrew/guidance';
import {
  ADVERSARY_STATS_BY_TIER,
  ENVIRONMENT_STATS_BY_TIER,
} from '@/lib/homebrew/guidance';
import { cn } from '@/lib/utils';

function BaselineGrid({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
      {rows.map(row => (
        <div key={row.label} className="min-w-0">
          <dt className="text-muted-foreground text-[10px] tracking-wide uppercase">
            {row.label}
          </dt>
          <dd className="text-xs font-medium tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdversaryTierBaseline({
  tier,
  onApply,
  className,
}: {
  tier: TierNumber | null;
  onApply?: (stats: AdversaryTierStats) => void;
  className?: string;
}) {
  if (!tier) return null;
  const stats = ADVERSARY_STATS_BY_TIER[tier];
  return (
    <div
      className={cn(
        'border-border/60 space-y-2 rounded-md border border-dashed p-2.5',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium">
          Tier {tier} baseline{' '}
          <span className="text-muted-foreground font-normal">
            (SRD Improvised Statistics)
          </span>
        </p>
        {onApply ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs"
            onClick={() => onApply(stats)}
          >
            <Wand2 className="size-3" aria-hidden />
            Apply baseline
          </Button>
        ) : null}
      </div>
      <BaselineGrid
        rows={[
          { label: 'Difficulty', value: String(stats.difficulty) },
          {
            label: 'Thresholds',
            value: `${stats.majorThreshold}/${stats.severeThreshold}`,
          },
          { label: 'Attack', value: `+${stats.attackModifier}` },
          {
            label: 'Damage',
            value: `${stats.damageDiceLow} – ${stats.damageDiceHigh}`,
          },
        ]}
      />
    </div>
  );
}

export function EnvironmentTierBaseline({
  tier,
  onApply,
  className,
}: {
  tier: TierNumber | null;
  onApply?: (stats: { difficulty: number }) => void;
  className?: string;
}) {
  if (!tier) return null;
  const stats = ENVIRONMENT_STATS_BY_TIER[tier];
  return (
    <div
      className={cn(
        'border-border/60 space-y-2 rounded-md border border-dashed p-2.5',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium">
          Tier {tier} baseline{' '}
          <span className="text-muted-foreground font-normal">
            (SRD Environment Statistics)
          </span>
        </p>
        {onApply ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs"
            onClick={() => onApply({ difficulty: stats.difficulty })}
          >
            <Wand2 className="size-3" aria-hidden />
            Apply
          </Button>
        ) : null}
      </div>
      <BaselineGrid
        rows={[
          { label: 'Difficulty', value: String(stats.difficulty) },
          {
            label: 'Feature damage',
            value: `${stats.damageDiceLow} – ${stats.damageDiceHigh}`,
          },
        ]}
      />
    </div>
  );
}
