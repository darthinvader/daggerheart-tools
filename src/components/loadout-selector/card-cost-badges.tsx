import { AlertTriangle, Sparkle, Zap } from 'lucide-react';

import { RefTerm } from '@/components/references/browser/reference-inline-term';
import { Badge } from '@/components/ui/badge';
import { ICON_SIZE_MD } from '@/lib/icons';
import { cn } from '@/lib/utils';
import type { ActivationCost, CardCosts } from '@/lib/utils/card-costs';
import { formatActivationCost, getTotalHopeCost } from '@/lib/utils/card-costs';

const CostIcons = {
  recall: Zap,
  hope: Sparkle,
  stress: AlertTriangle,
} as const;

const COST_HINTS = {
  recallFree:
    'Free recall — swap this card from vault into loadout (no Stress).',
  recall: (cost: number) =>
    `Mark ${cost} Stress to swap this card from vault into loadout mid-scene.`,
  hope: (costs: ActivationCost[]) =>
    costs.length === 1
      ? `Spend ${formatActivationCost(costs[0])} when you activate this card.`
      : `Spend Hope to activate: ${costs.map(formatActivationCost).join(', ')}.`,
  stress: (costs: ActivationCost[]) =>
    costs.length === 1
      ? `Mark ${formatActivationCost(costs[0])} when you activate this card.`
      : `Mark Stress to activate: ${costs.map(formatActivationCost).join(', ')}.`,
} as const;

interface CardCostBadgesProps {
  costs: CardCosts;
  compact?: boolean;
}

function RecallCostBadge({
  cost,
  compact,
}: {
  cost: number;
  compact?: boolean;
}) {
  const isFree = cost === 0;
  const hint = isFree ? COST_HINTS.recallFree : COST_HINTS.recall(cost);

  const content = (
    <>
      <CostIcons.recall
        size={compact ? 12 : ICON_SIZE_MD}
        className="mr-0.5 inline-block"
      />
      {isFree ? 'Free' : cost}
    </>
  );

  return (
    <Badge
      variant={isFree ? 'secondary' : 'default'}
      className={cn(
        'font-mono',
        !isFree && 'bg-rose-500 hover:bg-rose-600',
        compact && 'rounded-md px-1.5 py-0 text-[10px]'
      )}
    >
      <RefTerm hint={hint} subtle className="text-inherit">
        {content}
      </RefTerm>
    </Badge>
  );
}

function ActivationCostBadge({
  costs,
  compact,
}: {
  costs: ActivationCost[];
  compact?: boolean;
}) {
  const hopeCosts = costs.filter(c => c.type === 'Hope');
  if (hopeCosts.length === 0) return null;

  const totalHope = getTotalHopeCost(hopeCosts);
  const displayValue = totalHope === 'variable' ? 'X' : totalHope;

  const hint = COST_HINTS.hope(hopeCosts);
  const content = (
    <>
      <CostIcons.hope
        size={compact ? 12 : ICON_SIZE_MD}
        className="mr-0.5 inline-block"
      />
      {displayValue}
    </>
  );

  return (
    <Badge
      variant="outline"
      className={cn(
        'border-amber-500/50 font-mono text-amber-600 dark:text-amber-400',
        compact && 'rounded-md px-1.5 py-0 text-[10px]'
      )}
    >
      <RefTerm hint={hint} subtle className="text-inherit">
        {content}
      </RefTerm>
    </Badge>
  );
}

function StressCostBadge({
  costs,
  compact,
}: {
  costs: ActivationCost[];
  compact?: boolean;
}) {
  const stressCosts = costs.filter(c => c.type === 'Stress');
  if (stressCosts.length === 0) return null;

  const totalStress = stressCosts.reduce(
    (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
    0
  );

  const hint = COST_HINTS.stress(stressCosts);
  const content = (
    <>
      <CostIcons.stress
        size={compact ? 12 : ICON_SIZE_MD}
        className="mr-0.5 inline-block"
      />
      {totalStress}
    </>
  );

  return (
    <Badge
      variant="outline"
      className={cn(
        'border-purple-500/50 font-mono text-purple-600 dark:text-purple-400',
        compact && 'rounded-md px-1.5 py-0 text-[10px]'
      )}
    >
      <RefTerm hint={hint} subtle className="text-inherit">
        {content}
      </RefTerm>
    </Badge>
  );
}

export function CardCostBadges({
  costs,
  compact = false,
}: CardCostBadgesProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-wrap items-center',
        compact ? 'gap-0.5' : 'gap-1'
      )}
    >
      <RecallCostBadge cost={costs.recallCost} compact={compact} />
      <ActivationCostBadge costs={costs.activationCosts} compact={compact} />
      <StressCostBadge costs={costs.activationCosts} compact={compact} />
    </div>
  );
}

export { ActivationCostBadge, RecallCostBadge, StressCostBadge };
