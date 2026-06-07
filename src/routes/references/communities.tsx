// Communities reference page — Unified ReferencePage component

import { createFileRoute } from '@tanstack/react-router';
import { Home } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { COMMUNITIES } from '@/lib/data/characters/communities';

type Community = (typeof COMMUNITIES)[number];

export const Route = createFileRoute('/references/communities')({
  component: CommunitiesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name']).optional().catch(undefined),
    }).parse(search),
});

// ─── Visual theming ───

const communityAccents: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Highborne: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-700 dark:text-yellow-400',
    border: 'border-yellow-500/30',
  },
  Loreborne: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-700 dark:text-blue-400',
    border: 'border-blue-500/30',
  },
  Orderborne: {
    bg: 'bg-purple-500/10',
    text: 'text-purple-700 dark:text-purple-400',
    border: 'border-purple-500/30',
  },
  Ridgeborne: {
    bg: 'bg-stone-500/10',
    text: 'text-stone-700 dark:text-stone-400',
    border: 'border-stone-500/30',
  },
  Seaborne: {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-700 dark:text-cyan-400',
    border: 'border-cyan-500/30',
  },
  Slyborne: {
    bg: 'bg-gray-500/10',
    text: 'text-gray-700 dark:text-gray-400',
    border: 'border-gray-500/30',
  },
  Underborne: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
  Wanderborne: {
    bg: 'bg-green-500/10',
    text: 'text-green-700 dark:text-green-400',
    border: 'border-green-500/30',
  },
  Wildborne: {
    bg: 'bg-lime-500/10',
    text: 'text-lime-700 dark:text-lime-400',
    border: 'border-lime-500/30',
  },
};

const defaultAccent = {
  bg: 'bg-indigo-500/10',
  text: 'text-indigo-700 dark:text-indigo-400',
  border: 'border-indigo-500/30',
};

// ─── Config ───

const communitiesConfig: ReferencePageConfig<Community> = {
  routePath: '/references/communities',
  routeName: 'communities',
  title: 'communities',
  items: [...COMMUNITIES],
  getId: c => c.name,
  getName: c => c.name,
  sortOptions: [
    {
      key: 'name',
      label: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
    },
  ],
  defaultSortKey: 'name',
  groupBy: items => [{ label: 'Communities', items }],
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <CompactListItem
      id={item.name}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe="bg-blue-500"
      icon={<Home className="size-4 text-blue-500" />}
      title={item.name}
      subtitle={`${item.commonTraits.slice(0, 3).join(', ')}${item.commonTraits.length > 3 ? '...' : ''}`}
      rightContent={compareButton}
    />
  ),
  renderDetail: item => <CommunityDetail community={item} />,
  detailTitle: item => item.name,
  getCopyText: getCommunityCopyText,
  getCompareItem: item => ({ id: item.name, name: item.name, data: item }),
};

// ─── Main Page ───

function CommunitiesReferencePage() {
  const searchParams = Route.useSearch();
  return (
    <ReferencePage
      config={communitiesConfig}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
      initialSelectedId={searchParams.id}
    />
  );
}

// ─── Detail ───

function CommunityDetail({ community }: { community: Community }) {
  const accent = communityAccents[community.name] ?? defaultAccent;

  return (
    <div className="space-y-6">
      <div className="bg-card space-y-2 rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex cursor-help items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
              Overview
            </div>
          </TooltipTrigger>
          <TooltipContent>
            General description of this community.
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm">{community.description}</p>
      </div>

      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-2 inline-flex cursor-help items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              <Home className="size-3" />
              Common Traits
            </div>
          </TooltipTrigger>
          <TooltipContent>
            Typical personality traits found in this community.
          </TooltipContent>
        </Tooltip>
        <div className="flex flex-wrap gap-2">
          {community.commonTraits.map((trait, idx) => (
            <Badge
              key={idx}
              variant="outline"
              className={`capitalize ${accent.bg} ${accent.text} ${accent.border}`}
            >
              {trait}
            </Badge>
          ))}
        </div>
      </div>

      <div className={`rounded-lg border p-4 ${accent.bg} ${accent.border}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              className={`${accent.bg} ${accent.text} ${accent.border} mb-1 inline-flex cursor-help items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase`}
            >
              Community Feature
            </div>
          </TooltipTrigger>
          <TooltipContent>
            Unique mechanical feature granted to characters from this community.
          </TooltipContent>
        </Tooltip>
        <h4 className="mt-2 font-semibold">{community.feature.name}</h4>
        <p className="text-muted-foreground text-sm">
          {community.feature.description}
        </p>
      </div>
    </div>
  );
}

// ─── Copy text generator ───

function getCommunityCopyText(community: Community): string {
  const lines: string[] = [];
  lines.push(community.name);
  lines.push('');
  lines.push(community.description);
  if (community.commonTraits.length > 0) {
    lines.push('');
    lines.push(`Common Traits: ${community.commonTraits.join(', ')}`);
  }
  lines.push('');
  lines.push(`Community Feature: ${community.feature.name}`);
  lines.push(community.feature.description);
  return lines.join('\n');
}
