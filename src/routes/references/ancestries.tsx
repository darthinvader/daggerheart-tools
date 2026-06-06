// Ancestries reference page — Browser pattern

import { createFileRoute } from '@tanstack/react-router';
import { Users } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ANCESTRIES } from '@/lib/data/characters/ancestries';

export const Route = createFileRoute('/references/ancestries')({
  component: AncestriesReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z
          .enum(['name', 'primary', 'secondary'])
          .optional()
          .catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
      })
      .parse(search),
});

type Ancestry = (typeof ANCESTRIES)[number];
type SortKey = 'name' | 'primary' | 'secondary';

const ancestryGradients: Record<string, string> = {
  Clank: 'from-slate-500 to-zinc-600',
  Drakona: 'from-red-500 to-orange-600',
  Dwarf: 'from-amber-600 to-yellow-700',
  Elf: 'from-teal-500 to-cyan-600',
  Faerie: 'from-pink-400 to-purple-500',
  Faun: 'from-lime-500 to-green-600',
  Firbolg: 'from-orange-600 to-red-700',
  Fungril: 'from-purple-500 to-violet-600',
  Galapa: 'from-green-600 to-emerald-700',
  Giant: 'from-gray-500 to-slate-600',
  Goblin: 'from-green-500 to-lime-600',
  Halfling: 'from-yellow-500 to-amber-600',
  Human: 'from-blue-500 to-indigo-600',
  Inferis: 'from-red-600 to-rose-700',
  Katari: 'from-orange-400 to-amber-500',
  Orc: 'from-emerald-600 to-green-700',
  Ribbet: 'from-lime-400 to-green-500',
  Simiah: 'from-amber-500 to-orange-600',
  Titan: 'from-stone-500 to-slate-600',
};

const defaultGradient = 'from-indigo-500 to-purple-600';

const SORTERS: Record<SortKey, (a: Ancestry, b: Ancestry) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  primary: (a, b) => a.primaryFeature.name.localeCompare(b.primaryFeature.name),
  secondary: (a, b) =>
    a.secondaryFeature.name.localeCompare(b.secondaryFeature.name),
};

function getAncestryId(ancestry: Ancestry): string {
  return ancestry.name;
}

function filterAncestries(items: Ancestry[], search: string): Ancestry[] {
  if (!search) return items;
  const searchLower = search.toLowerCase();
  return items.filter(
    ancestry =>
      ancestry.name.toLowerCase().includes(searchLower) ||
      ancestry.description.toLowerCase().includes(searchLower) ||
      ancestry.primaryFeature.name.toLowerCase().includes(searchLower) ||
      ancestry.secondaryFeature.name.toLowerCase().includes(searchLower)
  );
}

// ─── Detail ───

function AncestryDetail({ ancestry }: { ancestry: Ancestry }) {
  const gradient = ancestryGradients[ancestry.name] ?? defaultGradient;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`rounded-xl bg-gradient-to-r p-5 ${gradient}`}>
        <div className="rounded-lg bg-black/30 p-4">
          <h2 className="text-2xl font-semibold text-white drop-shadow">
            <Users className="mr-2 inline-block size-6" />
            {ancestry.name}
          </h2>
          <div className="mt-2 flex gap-2">
            <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
              {ancestry.heightRange}
            </Badge>
            <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
              {ancestry.lifespan}
            </Badge>
          </div>
        </div>
      </div>

      {/* Overview */}
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
              Overview
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            General description and summary.
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground mt-2 text-sm">
          {ancestry.description}
        </p>
      </div>

      {/* Physical Characteristics */}
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              <Users className="size-3" />
              Physical Characteristics
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Common physical traits.
          </TooltipContent>
        </Tooltip>
        <div className="mt-2 flex flex-wrap gap-2">
          {ancestry.physicalCharacteristics.map((char, idx) => (
            <Badge key={idx} variant="outline" className="bg-muted/50">
              {char}
            </Badge>
          ))}
        </div>
      </div>

      {/* Primary Feature */}
      <div className="rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              Primary Feature
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Signature primary feature.
          </TooltipContent>
        </Tooltip>
        <h4 className="mt-2 mb-2 font-semibold">
          {ancestry.primaryFeature.name}
        </h4>
        <p className="text-muted-foreground text-sm">
          {ancestry.primaryFeature.description}
        </p>
      </div>

      {/* Secondary Feature */}
      <div className="rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-cyan-700 uppercase dark:text-cyan-300">
              Secondary Feature
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Supporting secondary feature.
          </TooltipContent>
        </Tooltip>
        <h4 className="mt-2 mb-2 font-semibold">
          {ancestry.secondaryFeature.name}
        </h4>
        <p className="text-muted-foreground text-sm">
          {ancestry.secondaryFeature.description}
        </p>
      </div>
    </div>
  );
}

// ─── Copy text generator ───

function getAncestryCopyText(ancestry: Ancestry): string {
  const lines: string[] = [];
  lines.push(ancestry.name);
  lines.push(`${ancestry.heightRange} · ${ancestry.lifespan}`);
  lines.push('');
  lines.push(ancestry.description);
  lines.push('');
  lines.push(`Primary Feature: ${ancestry.primaryFeature.name}`);
  lines.push(ancestry.primaryFeature.description);
  lines.push('');
  lines.push(`Secondary Feature: ${ancestry.secondaryFeature.name}`);
  lines.push(ancestry.secondaryFeature.description);
  return lines.join('\n');
}

// ─── List Item ───

function AncestryListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: Ancestry;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  return (
    <CompactListItem
      id={getAncestryId(item)}
      isSelected={isSelected}
      onClick={onClick}
      icon={<Users className="size-4 text-teal-500" />}
      title={item.name}
      subtitle={`${item.heightRange} · ${item.lifespan}`}
      badges={[
        <Badge
          key="pri"
          variant="outline"
          className="bg-amber-500/10 text-[10px] text-amber-700 dark:text-amber-400"
        >
          {item.primaryFeature.name}
        </Badge>,
        <Badge
          key="sec"
          variant="outline"
          className="bg-cyan-500/10 text-[10px] text-cyan-700 dark:text-cyan-400"
        >
          {item.secondaryFeature.name}
        </Badge>,
      ]}
      rightContent={compareButton}
    />
  );
}

// ─── Main Page ───

function AncestriesReferencePage() {
  const searchParams = Route.useSearch();

  const config: ReferencePageConfig<Ancestry> = {
    routePath: '/references/ancestries',
    routeName: 'ancestries',
    title: 'ancestries',
    items: ANCESTRIES,
    getId: getAncestryId,
    getName: getAncestryId,
    sortOptions: [
      { key: 'name', label: 'Name', sort: SORTERS.name },
      { key: 'primary', label: 'Primary', sort: SORTERS.primary },
      { key: 'secondary', label: 'Secondary', sort: SORTERS.secondary },
    ],
    defaultSortKey: 'name',
    filterConfig: {
      generateChips: () => [],
      apply: (items, search) => filterAncestries(items, search),
    },
    groupBy: items => [{ label: 'Ancestries', items }],
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <AncestryListItem
        item={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <AncestryDetail ancestry={item} />,
    detailTitle: item => item.name,
    detailSubtitle: item => `${item.heightRange} · ${item.lifespan}`,
    getCopyText: getAncestryCopyText,
    getCompareItem: item => ({ id: item.name, name: item.name, data: item }),
    renderComparison: items => (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(item => (
          <div key={item.id} className="min-w-0">
            <AncestryDetail ancestry={item.data} />
          </div>
        ))}
      </div>
    ),
    compareTitle: 'Compare Ancestries',
  };

  return (
    <ReferencePage
      config={config}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
    />
  );
}
