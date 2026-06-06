// Domain cards reference page — Refactored to use ReferencePage

import { createFileRoute } from '@tanstack/react-router';
import { Sparkles, Zap } from 'lucide-react';
import * as React from 'react';
import { useMemo } from 'react';
import { z } from 'zod';

import { CardCostBadges } from '@/components/loadout-selector/card-cost-badges';
import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ALL_DOMAIN_NAMES, getAllDomainCards } from '@/lib/data/domains';
import { AlertTriangle, Sparkle } from '@/lib/icons';
import type { DomainCard } from '@/lib/schemas/domains';
import { cn } from '@/lib/utils';
import { getCardCosts } from '@/lib/utils/card-costs';

export const Route = createFileRoute('/references/domain-cards')({
  component: DomainCardsReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z
          .enum(['name', 'domain', 'level', 'type'])
          .optional()
          .catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
        f: z.string().optional().catch(undefined),
      })
      .parse(search),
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
  const Icon = card.type === 'Ability' ? Zap : Sparkles;

  return (
    <CompactListItem
      id={getCardId(card)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={cn('bg-gradient-to-b', domainColor.gradient)}
      icon={<Icon className="size-4" />}
      title={card.name}
      subtitle={card.domain}
      badges={[
        <Badge
          key="lvl"
          className={cn(
            'py-0 text-xs',
            levelColors[card.level] ?? 'bg-gray-500/20'
          )}
        >
          Lvl {card.level}
        </Badge>,
        <Badge
          key="type"
          variant="outline"
          className={cn('py-0 text-xs', cardTypeColors[card.type])}
        >
          {card.type}
        </Badge>,
      ]}
      rightContent={
        <div className="flex items-center gap-1.5">
          <CardCostBadges costs={costs} compact />
          {compareButton}
        </div>
      }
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
}: {
  card: DomainCard;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const domainColor = domainColors[card.domain] ?? defaultDomainColor;
  const costs = useMemo(() => getCardCosts(card), [card]);
  const hasActivationCosts = costs.activationCosts.length > 0;
  const hopeCosts = costs.activationCosts.filter(c => c.type === 'Hope');
  const stressCosts = costs.activationCosts.filter(c => c.type === 'Stress');

  return (
    <div className="space-y-4">
      <div
        className={cn(
          'mb-4 rounded-xl bg-gradient-to-r p-5',
          domainColor.gradient
        )}
      >
        <div className="rounded-lg bg-black/30 p-4">
          <h2 className="text-xl font-bold text-white drop-shadow">
            {card.name}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="cursor-help border-slate-900/40 bg-slate-900/80 text-white">
                  Level {card.level}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                Character level requirement to use this card
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="cursor-help border-slate-900/40 bg-slate-900/80 text-white">
                  {card.type}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>Card type: {card.type}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="cursor-help border-slate-900/40 bg-slate-900/80 text-white">
                  {card.domain}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>Domain: {card.domain}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg border p-4">
        <h4 className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help">Costs</span>
            </TooltipTrigger>
            <TooltipContent>
              Hope and Stress costs to recall and activate this card
            </TooltipContent>
          </Tooltip>
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="cursor-help rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 transition-colors hover:bg-rose-500/20">
                <div className="text-muted-foreground text-xs">Recall Cost</div>
                <div className="text-lg font-bold text-rose-700 dark:text-rose-400">
                  <Zap className="mr-1 inline-block size-4" />
                  {costs.recallCost === 0 ? 'Free' : costs.recallCost}
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              Stress cost to recall this card from your loadout
            </TooltipContent>
          </Tooltip>
          {hopeCosts.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="cursor-help rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 transition-colors hover:bg-amber-500/20">
                  <div className="text-muted-foreground text-xs">
                    Activation (Hope)
                  </div>
                  <div className="text-lg font-bold text-amber-700 dark:text-amber-400">
                    <Sparkle className="mr-1 inline-block size-4" />
                    {hopeCosts
                      .map(c => (c.amount === 'any' ? 'X' : c.amount))
                      .join(' + ')}
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                Hope cost to activate this card&apos;s effect
              </TooltipContent>
            </Tooltip>
          )}
          {stressCosts.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="cursor-help rounded-lg border border-purple-500/30 bg-purple-500/10 p-3 transition-colors hover:bg-purple-500/20">
                  <div className="text-muted-foreground text-xs">
                    Activation (Stress)
                  </div>
                  <div className="text-lg font-bold text-purple-700 dark:text-purple-400">
                    <AlertTriangle className="mr-1 inline-block size-4" />
                    {stressCosts.reduce(
                      (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
                      0
                    )}
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                Stress cost to activate this card&apos;s effect
              </TooltipContent>
            </Tooltip>
          )}
          {costs.recallCost === 0 && !hasActivationCosts && (
            <div className="rounded-lg border border-dashed p-3">
              <div className="text-muted-foreground text-xs">Activation</div>
              <div className="text-muted-foreground text-lg font-bold">
                Free
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-card rounded-lg border p-4">
        <h4 className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help">Description</span>
            </TooltipTrigger>
            <TooltipContent>Card effect and rules text</TooltipContent>
          </Tooltip>
        </h4>
        <p className="text-sm leading-relaxed whitespace-pre-line">
          {card.description}
        </p>
      </div>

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
    </div>
  );
}

// ─── Config ───

const allCards = getAllDomainCards();

const config: ReferencePageConfig<DomainCard> = {
  routePath: '/references/domain-cards',
  routeName: 'domain-cards',
  title: 'cards',
  items: allCards,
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
      const chips: import('@/components/references/browser').FilterChip[] = [];
      const domainCounts: Record<string, number> = {};
      const typeCounts: Record<string, number> = {};
      const levelCounts: Record<string, number> = {};

      for (const card of items) {
        domainCounts[card.domain] = (domainCounts[card.domain] ?? 0) + 1;
        typeCounts[card.type] = (typeCounts[card.type] ?? 0) + 1;
        levelCounts[String(card.level)] =
          (levelCounts[String(card.level)] ?? 0) + 1;
      }

      for (const domain of ALL_DOMAIN_NAMES) {
        const count = domainCounts[domain];
        if (count) {
          chips.push({
            id: `domain:${domain}`,
            label: `${domain} (${count})`,
            active: activeFilters.has(`domain:${domain}`),
          });
        }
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
  getCopyText: item =>
    `${item.name}\nLevel ${item.level} \u00b7 ${item.type} \u00b7 ${item.domain}\n\n${item.description}`,
  getCompareItem: item => ({
    id: getCardId(item),
    name: item.name,
    data: item,
  }),
  renderComparison: (items: ComparisonItem<DomainCard>[]) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(item => (
        <div
          key={item.id}
          className="bg-card overflow-hidden rounded-lg border p-4"
        >
          <h3 className="mb-3 text-lg font-semibold">{item.name}</h3>
          <CardDetail card={item.data} />
        </div>
      ))}
    </div>
  ),
  compareTitle: 'Compare Domain Cards',
};

// ─── Page Component ───

function DomainCardsReferencePage() {
  const searchParams = Route.useSearch();
  return (
    <ReferencePage
      config={config}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
      initialFilters={searchParams.f}
    />
  );
}
