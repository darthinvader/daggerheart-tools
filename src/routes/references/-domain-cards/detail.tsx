import { Zap } from 'lucide-react';
import { useMemo } from 'react';

import {
  ActivationCostBadge,
  RecallCostBadge,
  StressCostBadge,
} from '@/components/loadout-selector/card-cost-badges';
import {
  DetailBody,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getCardLevelValueHint,
  getCardTypeTooltip,
  getDomainTooltip,
  HINT,
  MetaBadge,
} from '@/components/references/browser';
import type { DomainCard } from '@/lib/schemas/domains';
import { cn } from '@/lib/utils';
import type { CardCosts } from '@/lib/utils/card-costs';
import { getCardCosts } from '@/lib/utils/card-costs';

import { defaultDomainColor, domainColors } from './constants';

export function DomainCardListCosts({ costs }: { costs: CardCosts }) {
  const hasRecall = costs.recallCost > 0;
  const hasHope = costs.activationCosts.some(c => c.type === 'Hope');
  const hasStress = costs.activationCosts.some(c => c.type === 'Stress');

  if (!hasRecall && !hasHope && !hasStress) return null;

  return (
    <>
      {hasRecall && <RecallCostBadge cost={costs.recallCost} compact />}
      {hasHope && <ActivationCostBadge costs={costs.activationCosts} compact />}
      {hasStress && <StressCostBadge costs={costs.activationCosts} compact />}
    </>
  );
}

export function CardDetail({
  card,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  compare = false,
}: {
  card: DomainCard;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  compare?: boolean;
}) {
  const costs = useMemo(() => getCardCosts(card), [card]);
  const hasActivationCosts = costs.activationCosts.length > 0;
  const hopeCosts = costs.activationCosts.filter(c => c.type === 'Hope');
  const stressCosts = costs.activationCosts.filter(c => c.type === 'Stress');

  const hopeTotal = hopeCosts
    .map(c => (c.amount === 'any' ? 'X' : c.amount))
    .join(' + ');
  const stressTotal = stressCosts.reduce(
    (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
    0
  );

  return (
    <DetailBody>
      <DetailSection title="Costs" compare={compare}>
        <DetailStatGrid cols={3} compare={compare}>
          <DetailStat
            label="Recall"
            value={
              costs.recallCost === 0 ? (
                'Free'
              ) : (
                <>
                  <Zap className="mr-0.5 inline size-3.5" />
                  {costs.recallCost}
                </>
              )
            }
            hint={HINT.recall}
            valueHint={
              costs.recallCost === 0
                ? 'No Stress to swap this card from vault into loadout mid-scene.'
                : `Mark ${costs.recallCost} Stress to swap from vault into loadout mid-scene.`
            }
            compare={compare}
          />
          {hopeCosts.length > 0 && (
            <DetailStat
              label="Activation (Hope)"
              value={hopeTotal}
              hint={HINT.hope}
              valueHint={`Spend ${hopeTotal} Hope to activate this card's effect.`}
              compare={compare}
            />
          )}
          {stressCosts.length > 0 && (
            <DetailStat
              label="Activation (Stress)"
              value={stressTotal}
              hint={HINT.activation}
              valueHint={`Mark ${stressTotal} Stress to activate this card's effect.`}
              compare={compare}
            />
          )}
          {costs.recallCost === 0 && !hasActivationCosts && (
            <DetailStat label="Activation" value="Free" compare={compare} />
          )}
        </DetailStatGrid>
      </DetailSection>

      <DetailSection title="Description" compare={compare}>
        <DetailProse>{card.description}</DetailProse>
      </DetailSection>

      {typeof onPrev === 'function' && typeof onNext === 'function' && (
        <div className="flex items-center justify-between border-t pt-4">
          <button
            className={cn(
              'inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
              hasPrev
                ? 'hover:bg-accent hover:text-accent-foreground'
                : 'cursor-not-allowed opacity-50'
            )}
            disabled={!hasPrev}
            onClick={onPrev}
          >
            <span className="mr-1">&#8592;</span>
            Previous
          </button>
          <button
            className={cn(
              'inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
              hasNext
                ? 'hover:bg-accent hover:text-accent-foreground'
                : 'cursor-not-allowed opacity-50'
            )}
            disabled={!hasNext}
            onClick={onNext}
          >
            Next
            <span className="ml-1">&#8594;</span>
          </button>
        </div>
      )}
    </DetailBody>
  );
}

export function CardDetailMeta({ card }: { card: DomainCard }) {
  const domainColor = domainColors[card.domain] ?? defaultDomainColor;
  return (
    <DetailMeta>
      <MetaBadge hint={getCardLevelValueHint(card.level)} variant="outline">
        Level {card.level}
      </MetaBadge>
      <MetaBadge hint={getCardTypeTooltip(card.type)} variant="outline">
        {card.type}
      </MetaBadge>
      <MetaBadge
        hint={getDomainTooltip(card.domain)}
        variant="outline"
        className={cn(domainColor.bg, domainColor.text, domainColor.border)}
      >
        {card.domain}
      </MetaBadge>
    </DetailMeta>
  );
}
