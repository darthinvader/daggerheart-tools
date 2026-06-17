import { AlertTriangle, Heart, type LucideIcon, Zap } from 'lucide-react';
import type { ComponentProps } from 'react';

import { RefTerm } from '@/components/references/browser/reference-inline-term';
import { Badge } from '@/components/ui/badge';
import { ICON_SIZE_MD } from '@/lib/icons';
import { cn } from '@/lib/utils';
import type { ActivationCost, CardCosts } from '@/lib/utils/card-costs';
import {
  formatActivationCost,
  sumActivationCosts,
} from '@/lib/utils/card-costs';

const CostIcons = {
  recall: Zap,
  hope: Heart,
  stress: AlertTriangle,
} as const;

const COST_HINTS = {
  recallFree:
    'Free recall — swap this card from vault into loadout (no Stress).',
  recall: (cost: number) =>
    `Recall: mark ${cost} Stress to swap this card from vault into loadout mid-scene.`,
  hope: (costs: ActivationCost[]) =>
    costs.length === 1
      ? `Activation: spend ${formatActivationCost(costs[0])} when you use this card.`
      : `Activation: spend Hope — ${costs.map(formatActivationCost).join(', ')}.`,
  stress: (costs: ActivationCost[]) =>
    costs.length === 1
      ? `Activation: mark ${formatActivationCost(costs[0])} when you use this card.`
      : `Activation: mark Stress — ${costs.map(formatActivationCost).join(', ')}.`,
} as const;

const ACTIVATION_STYLES = {
  Hope: {
    icon: CostIcons.hope,
    prefix: 'H',
    label: 'Hope',
    className: 'border-amber-500/50 text-amber-600 dark:text-amber-400',
    hint: COST_HINTS.hope,
  },
  Stress: {
    icon: CostIcons.stress,
    prefix: 'S',
    label: 'Stress',
    className: 'border-purple-500/50 text-purple-600 dark:text-purple-400',
    hint: COST_HINTS.stress,
  },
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

  const content = compact ? (
    <>
      <CostIcons.recall size={12} className="mr-0.5 inline-block" />
      {isFree ? 'Free' : `R${cost}`}
    </>
  ) : (
    <>
      <CostIcons.recall size={ICON_SIZE_MD} className="mr-0.5 inline-block" />
      {isFree ? 'Recall · Free' : `Recall · ${cost}`}
    </>
  );

  return (
    <Badge
      variant={isFree ? 'secondary' : 'outline'}
      className={cn(
        'font-mono',
        isFree
          ? 'text-muted-foreground'
          : 'border-rose-500/50 text-rose-600 dark:text-rose-400',
        compact && 'rounded-md px-1 py-0 text-[10px] leading-4'
      )}
    >
      <RefTerm hint={hint} subtle className="text-inherit">
        {content}
      </RefTerm>
    </Badge>
  );
}

function ActivationTypeBadge({
  type,
  costs,
  compact,
}: {
  type: ActivationCost['type'];
  costs: ActivationCost[];
  compact?: boolean;
}) {
  const filtered = costs.filter(cost => cost.type === type);
  if (filtered.length === 0) return null;

  const total = sumActivationCosts(filtered, type);
  const displayValue = total === 'variable' ? 'X' : total;
  const style = ACTIVATION_STYLES[type];
  const Icon: LucideIcon = style.icon;

  const content = compact ? (
    <>
      <Icon size={12} className="mr-0.5 inline-block" />
      {style.prefix}
      {displayValue}
    </>
  ) : (
    <>
      <Icon size={ICON_SIZE_MD} className="mr-0.5 inline-block" />
      {style.label} · {displayValue}
    </>
  );

  return (
    <Badge
      variant="outline"
      className={cn(
        'font-mono',
        style.className,
        compact && 'rounded-md px-1 py-0 text-[10px] leading-4'
      )}
    >
      <RefTerm hint={style.hint(filtered)} subtle className="text-inherit">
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
        'card-cost-badges flex min-w-0 flex-wrap items-center justify-end',
        compact ? 'gap-1.5' : 'gap-2'
      )}
    >
      <RecallCostBadge cost={costs.recallCost} compact={compact} />
      <ActivationTypeBadge
        type="Hope"
        costs={costs.activationCosts}
        compact={compact}
      />
      <ActivationTypeBadge
        type="Stress"
        costs={costs.activationCosts}
        compact={compact}
      />
    </div>
  );
}

export function ActivationCostBadge(
  props: Omit<ComponentProps<typeof ActivationTypeBadge>, 'type'>
) {
  return <ActivationTypeBadge type="Hope" {...props} />;
}

export function StressCostBadge(
  props: Omit<ComponentProps<typeof ActivationTypeBadge>, 'type'>
) {
  return <ActivationTypeBadge type="Stress" {...props} />;
}

export { RecallCostBadge };
