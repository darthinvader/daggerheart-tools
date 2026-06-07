// Domain cards reference page — Refactored to use ReferencePage

import { createFileRoute } from '@tanstack/react-router';
import { Zap } from 'lucide-react';
import * as React from 'react';
import { useMemo } from 'react';
import { z } from 'zod';

import {
  ActivationCostBadge,
  RecallCostBadge,
  StressCostBadge,
} from '@/components/loadout-selector/card-cost-badges';
import { ReferencePageSkeleton } from '@/components/references';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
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
  type ReferencePageConfig,
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import type { ComparisonItem } from '@/components/references/compare-context';
import type { DomainCard } from '@/lib/schemas/domains';
import { cn } from '@/lib/utils';
import type { CardCosts } from '@/lib/utils/card-costs';
import { getCardCosts } from '@/lib/utils/card-costs';

export const Route = createFileRoute('/references/domain-cards')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadDomainCards()),
  pendingMs: 0,
  component: DomainCardsReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z
        .enum(['name', 'domain', 'level', 'type'])
        .optional()
        .catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
});

// ─── Colors ───

const domainColors: Record<
  string,
  { gradient: string; bg: string; text: string; border: string }
> = {
  Arcana: {
    gradient: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-500/10',
    text: 'text-violet-700 dark:text-violet-400',
    border: 'border-violet-500/30',
  },
  Blade: {
    gradient: 'from-red-500 to-rose-600',
    bg: 'bg-red-500/10',
    text: 'text-red-700 dark:text-red-400',
    border: 'border-red-500/30',
  },
  Bone: {
    gradient: 'from-stone-500 to-slate-600',
    bg: 'bg-stone-500/10',
    text: 'text-stone-700 dark:text-stone-400',
    border: 'border-stone-500/30',
  },
  Codex: {
    gradient: 'from-amber-500 to-yellow-600',
    bg: 'bg-amber-500/10',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
  Grace: {
    gradient: 'from-pink-500 to-rose-600',
    bg: 'bg-pink-500/10',
    text: 'text-pink-700 dark:text-pink-400',
    border: 'border-pink-500/30',
  },
  Midnight: {
    gradient: 'from-indigo-600 to-purple-800',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-700 dark:text-indigo-400',
    border: 'border-indigo-500/30',
  },
  Sage: {
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-500/30',
  },
  Splendor: {
    gradient: 'from-yellow-400 to-amber-500',
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-700 dark:text-yellow-400',
    border: 'border-yellow-500/30',
  },
  Valor: {
    gradient: 'from-orange-500 to-red-600',
    bg: 'bg-orange-500/10',
    text: 'text-orange-700 dark:text-orange-400',
    border: 'border-orange-500/30',
  },
};

const defaultDomainColor = {
  gradient: 'from-gray-500 to-slate-600',
  bg: 'bg-gray-500/10',
  text: 'text-gray-700 dark:text-gray-400',
  border: 'border-gray-500/30',
};

const cardTypeColors: Record<string, string> = {
  Spell: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30',
  Ability:
    'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30',
  Grimoire:
    'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
};

const levelColors: Record<number, string> = {
  1: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  2: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  3: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
  4: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
  5: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
  6: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
  7: 'bg-amber-500/20 text-amber-700 dark:text-amber-400',
  8: 'bg-amber-500/20 text-amber-700 dark:text-amber-400',
  9: 'bg-red-500/20 text-red-700 dark:text-red-400',
  10: 'bg-red-500/20 text-red-700 dark:text-red-400',
};

// ─── Helpers ───

function getCardId(card: DomainCard): string {
  return `${card.domain}-${card.name}`;
}

function groupByDomain(
  cards: DomainCard[]
): import('@/components/references/browser').ListGroup<DomainCard>[] {
  const groups: Record<string, DomainCard[]> = {};
  for (const card of cards) {
    if (!groups[card.domain]) groups[card.domain] = [];
    groups[card.domain].push(card);
  }
  return Object.entries(groups)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, items]) => ({ label, items }));
}

// ─── List Item ───

function DomainCardListCosts({ costs }: { costs: CardCosts }) {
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

function DomainCardListItem({
  card,
  isSelected,
  onClick,
  compareButton,
}: {
  card: DomainCard;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const domainColor = domainColors[card.domain] ?? defaultDomainColor;
  const costs = useMemo(() => getCardCosts(card), [card]);

  return (
    <CompactListItem
      id={getCardId(card)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={cn('bg-gradient-to-b', domainColor.gradient)}
      title={card.name}
      badges={
        <>
          <MetaBadge
            compact
            hint={getDomainTooltip(card.domain)}
            variant="outline"
            className={cn(domainColor.bg, domainColor.text, domainColor.border)}
          >
            {card.domain}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getCardLevelValueHint(card.level)}
            variant="outline"
            className={levelColors[card.level] ?? 'bg-gray-500/20'}
          >
            Lv {card.level}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getCardTypeTooltip(card.type)}
            variant="outline"
            className={cardTypeColors[card.type]}
          >
            {card.type}
          </MetaBadge>
          <DomainCardListCosts costs={costs} />
        </>
      }
      rightContent={compareButton}
    />
  );
}

// ─── Detail ───

function CardDetail({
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

function CardDetailMeta({ card }: { card: DomainCard }) {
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

// ─── Config ───

function createDomainCardsConfig(
  items: DomainCard[]
): ReferencePageConfig<DomainCard> {
  return {
    routePath: '/references/domain-cards',
    routeName: 'domain-cards',
    title: 'cards',
    items,
    getId: getCardId,
    getName: card => card.name,
    sortOptions: [
      {
        key: 'name',
        label: 'Name',
        sort: (a, b) => a.name.localeCompare(b.name),
      },
      {
        key: 'domain',
        label: 'Domain',
        sort: (a, b) => {
          const c = a.domain.localeCompare(b.domain);
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
      {
        key: 'level',
        label: 'Level',
        sort: (a, b) => {
          const c = a.level - b.level;
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
      {
        key: 'type',
        label: 'Type',
        sort: (a, b) => {
          const c = a.type.localeCompare(b.type);
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
    ],
    defaultSortKey: 'domain',
    filterConfig: {
      generateChips: (items, activeFilters) => {
        const chips: import('@/components/references/browser').FilterChip[] =
          [];
        const domainCounts: Record<string, number> = {};
        const typeCounts: Record<string, number> = {};
        const levelCounts: Record<string, number> = {};

        for (const card of items) {
          domainCounts[card.domain] = (domainCounts[card.domain] ?? 0) + 1;
          typeCounts[card.type] = (typeCounts[card.type] ?? 0) + 1;
          levelCounts[String(card.level)] =
            (levelCounts[String(card.level)] ?? 0) + 1;
        }

        for (const domain of Object.keys(domainCounts).sort()) {
          const count = domainCounts[domain];
          chips.push({
            id: `domain:${domain}`,
            label: `${domain} (${count})`,
            active: activeFilters.has(`domain:${domain}`),
          });
        }

        for (const type of Object.keys(typeCounts).sort()) {
          chips.push({
            id: `type:${type}`,
            label: `${type} (${typeCounts[type]})`,
            active: activeFilters.has(`type:${type}`),
          });
        }

        for (let level = 1; level <= 10; level++) {
          const count = levelCounts[String(level)];
          if (count) {
            chips.push({
              id: `level:${level}`,
              label: `Lvl ${level} (${count})`,
              active: activeFilters.has(`level:${level}`),
            });
          }
        }

        return chips;
      },
      apply: (items, search, activeFilters) => {
        const domains = new Set<string>();
        const types = new Set<string>();
        const levels = new Set<string>();

        for (const id of activeFilters) {
          const [type, ...rest] = id.split(':');
          const value = rest.join(':');
          if (type === 'domain') domains.add(value);
          if (type === 'type') types.add(value);
          if (type === 'level') levels.add(value);
        }

        const searchLower = search.toLowerCase();

        return items.filter(card => {
          if (search) {
            if (
              !card.name.toLowerCase().includes(searchLower) &&
              !card.description.toLowerCase().includes(searchLower)
            ) {
              return false;
            }
          }
          if (domains.size > 0 && !domains.has(card.domain)) return false;
          if (types.size > 0 && !types.has(card.type)) return false;
          if (levels.size > 0 && !levels.has(String(card.level))) return false;
          return true;
        });
      },
    },
    groupBy: groupByDomain,
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <DomainCardListItem
        card={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <CardDetail card={item} />,
    detailTitle: item => item.name,
    detailSubtitle: item =>
      `Level ${item.level} \u00b7 ${item.type} \u00b7 ${item.domain}`,
    detailMeta: item => <CardDetailMeta card={item} />,
    getCopyText: item =>
      `${item.name}\nLevel ${item.level} \u00b7 ${item.type} \u00b7 ${item.domain}\n\n${item.description}`,
    getCompareItem: item => ({
      id: getCardId(item),
      name: item.name,
      data: item,
    }),
    renderComparison: (items: ComparisonItem<DomainCard>[]) => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            subtitle={`Level ${item.data.level} · ${item.data.type}`}
            meta={<CardDetailMeta card={item.data} />}
          >
            <CardDetail card={item.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Domain Cards',
  };
}

// ─── Page Component ───

function DomainCardsReferencePage() {
  const items = Route.useLoaderData();
  const config = useLoaderReferenceConfig(items, createDomainCardsConfig);
  const searchParams = Route.useSearch();
  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
