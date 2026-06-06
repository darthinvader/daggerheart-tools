// GM Moves reference page — Browser pattern

import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { Compass, Lightbulb, Target, Zap } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { GM_MOVE_CATEGORIES, GM_MOVES, type GMMove } from '@/lib/data/gm-moves';

export const Route = createFileRoute('/references/gm-moves')({
  component: GMMovesReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z.enum(['name', 'category']).optional().catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
        f: z.string().optional().catch(undefined),
      })
      .parse(search),
  pendingComponent: () => (
    <div className="text-muted-foreground p-8 text-center">
      Loading GM moves...
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

const categoryOrder: GMMove['category'][] = ['soft', 'medium', 'hard'];

const categoryColors: Record<GMMove['category'], string> = {
  soft: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  medium:
    'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
  hard: 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/40',
};

const categoryIcons: Record<GMMove['category'], React.ReactNode> = {
  soft: <Lightbulb className="size-3" />,
  medium: <Target className="size-3" />,
  hard: <Zap className="size-3" />,
};

const categoryLabels: Record<GMMove['category'], string> = {
  soft: 'Soft',
  medium: 'Medium',
  hard: 'Hard',
};

const categoryWhenToUse: Record<GMMove['category'], string> =
  GM_MOVE_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat.whenToUse;
      return acc;
    },
    {} as Record<GMMove['category'], string>
  );

function getMoveId(move: GMMove): string {
  return move.id;
}

function getGMMoveSearchText(move: GMMove) {
  return [
    move.name,
    move.description,
    categoryWhenToUse[move.category],
    ...(move.examples ?? []),
  ]
    .join(' ')
    .toLowerCase();
}

// ─── Detail ───

function GMMoveDetail({ move }: { move: GMMove }) {
  const catColor = categoryColors[move.category];
  const catLabel = categoryLabels[move.category];

  return (
    <div className="space-y-6">
      <div className="mb-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 p-5">
        <div className="rounded-lg bg-black/30 p-4">
          <h2 className="text-xl font-semibold text-white drop-shadow">
            <Compass className="mr-2 inline-block size-6" />
            {move.name}
          </h2>
          <div className="mt-3">
            <Badge className={`border-slate-900/40 bg-slate-900/80 text-white`}>
              {catLabel} Move
            </Badge>
          </div>
        </div>
      </div>

      <div className="bg-card space-y-2 rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex cursor-help items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-300">
              Description
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">What the move does</TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {move.description}
        </p>
      </div>

      <div className="bg-card space-y-2 rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex cursor-help items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              When to Use
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">
            When to make this move as a GM
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm">
          {categoryWhenToUse[move.category]}
        </p>
      </div>

      {move.examples && move.examples.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-2 inline-flex cursor-help items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
                Examples
              </div>
            </TooltipTrigger>
            <TooltipContent side="top">
              Example situations for this move in play
            </TooltipContent>
          </Tooltip>
          <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
            {move.examples.map((example, idx) => (
              <li key={idx}>{example}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Copy text generator ───

function getGMMoveCopyText(move: GMMove): string {
  const lines: string[] = [];
  lines.push(move.name);
  lines.push(`${categoryLabels[move.category]} Move`);
  lines.push('');
  lines.push(move.description);
  if (move.examples && move.examples.length > 0) {
    lines.push('');
    lines.push('Examples:');
    lines.push(...move.examples.map(e => `• ${e}`));
  }
  return lines.join('\n');
}

// ─── List Item ───

function GMMoveListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: GMMove;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const catColor = categoryColors[item.category];
  const catLabel = categoryLabels[item.category];

  return (
    <CompactListItem
      id={getMoveId(item)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe="bg-blue-500"
      icon={<Compass className="size-4 text-blue-500" />}
      title={item.name}
      subtitle={`${item.description.slice(0, 80)}${item.description.length > 80 ? '…' : ''}`}
      badges={[
        <Badge
          key="cat"
          variant="outline"
          className={`shrink-0 text-[10px] ${catColor}`}
        >
          {catLabel}
        </Badge>,
      ]}
      rightContent={compareButton}
    />
  );
}

// ─── Config ───

const config: ReferencePageConfig<GMMove> = {
  routePath: '/references/gm-moves',
  routeName: 'gm-moves',
  title: 'moves',
  items: [...GM_MOVES],
  getId: getMoveId,
  getName: item => item.name,
  sortOptions: [
    {
      key: 'name',
      label: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: 'category',
      label: 'Category',
      sort: (a, b) =>
        categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category),
    },
  ],
  defaultSortKey: 'category',
  filterConfig: {
    generateChips: (_items, activeFilters) => {
      return categoryOrder.map(cat => ({
        id: `cat:${cat}`,
        label: categoryLabels[cat],
        active: activeFilters.has(`cat:${cat}`),
      }));
    },
    apply: (items, search, activeFilters) => {
      const activeCategories = new Set<string>();
      for (const id of activeFilters) {
        const [, value] = id.split(':');
        if (value) activeCategories.add(value);
      }
      return items.filter(move => {
        if (activeCategories.size > 0 && !activeCategories.has(move.category))
          return false;
        if (!search) return true;
        return getGMMoveSearchText(move).includes(search.toLowerCase());
      });
    },
  },
  groupBy: items => {
    const groups: Record<string, GMMove[]> = {};
    for (const item of items) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return categoryOrder
      .map(key => ({
        label: `${categoryLabels[key]} Moves`,
        items: groups[key] ?? [],
      }))
      .filter(g => g.items.length > 0);
  },
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <GMMoveListItem
      item={item}
      isSelected={isSelected}
      onClick={onClick}
      compareButton={compareButton}
    />
  ),
  renderDetail: item => <GMMoveDetail move={item} />,
  detailTitle: item => item.name,
  detailSubtitle: item => `${categoryLabels[item.category]} Move`,
  getCopyText: getGMMoveCopyText,
  getCompareItem: item => ({
    id: getMoveId(item),
    name: item.name,
    data: item,
  }),
  renderComparison: items => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map(item => (
        <div key={item.id} className="bg-card rounded-lg border p-4">
          <div className="mb-3 text-sm font-semibold">{item.name}</div>
          <GMMoveDetail move={item.data} />
        </div>
      ))}
    </div>
  ),
  compareTitle: 'Compare Moves',
};

// ─── Main Page ───

function GMMovesReferencePage() {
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
