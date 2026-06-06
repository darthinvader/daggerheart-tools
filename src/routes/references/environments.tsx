// Environments reference page — Browser pattern

import { createFileRoute } from '@tanstack/react-router';
import { Compass, TreePine } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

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
import { TIERS } from '@/lib/constants';
import { ENVIRONMENTS } from '@/lib/data/environments';
import type { Environment } from '@/lib/schemas/environments';
import { tierColors } from '@/lib/utils/tier-colors';

export const Route = createFileRoute('/references/environments')({
  component: EnvironmentsReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z.enum(['name', 'tier', 'type']).optional().catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
        f: z.string().optional().catch(undefined),
      })
      .parse(search),
});

type EnvironmentItem = (typeof ENVIRONMENTS)[number];

const typeOrder: Environment['type'][] = [
  'Exploration',
  'Event',
  'Social',
  'Traversal',
];

const typeColors: Record<Environment['type'], string> = {
  Exploration: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/40',
  Event: 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40',
  Social:
    'bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-500/40',
  Traversal:
    'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
};

const defaultBadgeColor = 'bg-muted/50 text-foreground border-border';

function formatFeature(feature: Environment['features'][number]) {
  if (typeof feature === 'string') return feature;
  const type = feature.type ? `${feature.type}: ` : '';
  return `${feature.name} — ${type}${feature.description}`;
}

function formatDifficulty(difficulty: Environment['difficulty']) {
  return typeof difficulty === 'number' ? difficulty : difficulty;
}

function getEnvironmentId(environment: EnvironmentItem): string {
  return environment.name;
}

function getEnvironmentSearchText(environment: EnvironmentItem) {
  const impulses = environment.impulses.join(' ').toLowerCase();
  const adversaries = environment.potentialAdversaries.join(' ').toLowerCase();
  const features = environment.features
    .map(feature => formatFeature(feature).toLowerCase())
    .join(' ');
  return [
    environment.name,
    environment.description,
    environment.type,
    impulses,
    adversaries,
    features,
  ]
    .join(' ')
    .toLowerCase();
}

// ─── Detail ───

function EnvironmentDetail({ environment }: { environment: EnvironmentItem }) {
  return (
    <div className="space-y-6">
      <div className="mb-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 p-5">
        <div className="rounded-lg bg-black/30 p-4">
          <h2 className="text-2xl font-semibold text-white drop-shadow">
            <TreePine className="mr-2 inline-block size-6" />
            {environment.name}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
              Tier {environment.tier}
            </Badge>
            <Badge className={`border-slate-900/40 bg-slate-900/80 text-white`}>
              {environment.type}
            </Badge>
          </div>
        </div>
      </div>

      <div className="bg-card space-y-2 rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
              Overview
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            General scene description and summary.
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm">
          {environment.description}
        </p>
      </div>

      <div className="bg-card grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm">
        <div className="col-span-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                <Compass className="size-3" />
                Scene Stats
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Difficulty, impulse count, and potential adversaries.
            </TooltipContent>
          </Tooltip>
        </div>
        <div>
          <span className="font-semibold">Difficulty</span>{' '}
          {formatDifficulty(environment.difficulty)}
        </div>
        <div>
          <span className="font-semibold">Impulses</span>{' '}
          {environment.impulses.length}
        </div>
        {environment.potentialAdversaries.length > 0 && (
          <div className="col-span-2">
            <span className="font-semibold">Potential Adversaries</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {environment.potentialAdversaries.map((a, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {a}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {environment.impulses.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
                Impulses
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Scene-driving impulses and behaviors.
            </TooltipContent>
          </Tooltip>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {environment.impulses.map((impulse, idx) => (
              <li key={idx}>{impulse}</li>
            ))}
          </ul>
        </div>
      )}

      {environment.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                Features
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Special mechanics and scene features.
            </TooltipContent>
          </Tooltip>
          <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
            {environment.features.map((feature, idx) => (
              <li key={idx}>{formatFeature(feature)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Copy text generator ───

function getEnvironmentCopyText(environment: EnvironmentItem): string {
  const lines: string[] = [];
  lines.push(environment.name);
  lines.push(
    `Tier ${environment.tier} · ${environment.type} · Difficulty ${formatDifficulty(environment.difficulty)}`
  );
  lines.push('');
  lines.push(environment.description);
  if (environment.impulses.length > 0) {
    lines.push('');
    lines.push('Impulses:');
    lines.push(...environment.impulses.map(i => `• ${i}`));
  }
  if (environment.features.length > 0) {
    lines.push('');
    lines.push('Features:');
    lines.push(...environment.features.map(f => `• ${formatFeature(f)}`));
  }
  if (environment.potentialAdversaries.length > 0) {
    lines.push('');
    lines.push(
      `Potential Adversaries: ${environment.potentialAdversaries.join(', ')}`
    );
  }
  return lines.join('\n');
}

// ─── List Item ───

function EnvironmentListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: EnvironmentItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const tierBadge = tierColors[item.tier] ?? defaultBadgeColor;
  const typeBadge = typeColors[item.type] ?? defaultBadgeColor;

  return (
    <CompactListItem
      id={getEnvironmentId(item)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe="bg-emerald-500"
      icon={<TreePine className="size-4 text-emerald-500" />}
      title={item.name}
      subtitle={`Difficulty ${formatDifficulty(item.difficulty)} · ${item.impulses.length} impulses`}
      badges={[
        <Badge
          key="t"
          variant="outline"
          className={`shrink-0 text-[10px] ${tierBadge}`}
        >
          T{item.tier}
        </Badge>,
        <Badge
          key="type"
          variant="outline"
          className={`shrink-0 text-[10px] ${typeBadge}`}
        >
          {item.type}
        </Badge>,
      ]}
      rightContent={compareButton}
    />
  );
}

// ─── Filtering & Sorting ───

function filterEnvironments(
  items: EnvironmentItem[],
  search: string,
  activeFilters: Set<string>
) {
  const activeTiers = new Set<string>();
  const activeTypes = new Set<string>();
  for (const id of activeFilters) {
    const [type, value] = id.split(':');
    if (type === 'tier') activeTiers.add(value);
    if (type === 'type') activeTypes.add(value);
  }

  return items.filter(environment => {
    if (activeTiers.size > 0 && !activeTiers.has(environment.tier))
      return false;
    if (activeTypes.size > 0 && !activeTypes.has(environment.type))
      return false;
    if (!search) return true;
    return getEnvironmentSearchText(environment).includes(search.toLowerCase());
  });
}

function groupEnvironments(items: EnvironmentItem[]) {
  const groups: Record<string, EnvironmentItem[]> = {};
  for (const item of items) {
    const key = item.type;
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return typeOrder
    .map(key => ({ label: key, items: groups[key] ?? [] }))
    .filter(g => g.items.length > 0);
}

// ─── Page Config ───

const config: ReferencePageConfig<EnvironmentItem> = {
  routePath: '/references/environments',
  routeName: 'environments',
  title: 'environments',
  items: [...ENVIRONMENTS],
  getId: getEnvironmentId,
  getName: getEnvironmentId,
  sortOptions: [
    {
      key: 'name',
      label: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: 'tier',
      label: 'Tier',
      sort: (a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier),
    },
    {
      key: 'type',
      label: 'Type',
      sort: (a, b) => a.type.localeCompare(b.type),
    },
  ],
  defaultSortKey: 'name',
  filterConfig: {
    generateChips: (_items, activeFilters) => {
      const chips = [];
      for (const tier of TIERS) {
        chips.push({
          id: `tier:${tier}`,
          label: `Tier ${tier}`,
          active: activeFilters.has(`tier:${tier}`),
        });
      }
      for (const type of typeOrder) {
        chips.push({
          id: `type:${type}`,
          label: type,
          active: activeFilters.has(`type:${type}`),
        });
      }
      return chips;
    },
    apply: (items, search, activeFilters) =>
      filterEnvironments(items, search, activeFilters),
  },
  groupBy: groupEnvironments,
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <EnvironmentListItem
      item={item}
      isSelected={isSelected}
      onClick={onClick}
      compareButton={compareButton}
    />
  ),
  renderDetail: item => <EnvironmentDetail environment={item} />,
  detailTitle: item => item.name,
  detailSubtitle: item => `Tier ${item.tier} · ${item.type}`,
  getCopyText: getEnvironmentCopyText,
  getCompareItem: item => ({
    id: getEnvironmentId(item),
    name: item.name,
    data: item,
  }),
  renderComparison: (items: ComparisonItem<EnvironmentItem>[]) => (
    <div className="grid gap-6 md:grid-cols-2">
      {items.map(ci => (
        <div key={ci.id} className="space-y-6">
          <EnvironmentDetail environment={ci.data} />
        </div>
      ))}
    </div>
  ),
  compareTitle: 'Compare Environments',
};

// ─── Main Page ───

function EnvironmentsReferencePage() {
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
