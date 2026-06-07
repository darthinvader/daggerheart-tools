// Communities reference page — Unified ReferencePage component

import { createFileRoute } from '@tanstack/react-router';
import * as React from 'react';
import { z } from 'zod';

import { ReferencePageSkeleton } from '@/components/references';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  DetailBody,
  DetailProse,
  DetailSection,
  type ReferencePageConfig,
  ReferenceRoutePage,
  truncateSnippet,
  useLoaderReferenceConfig,
} from '@/components/references/browser';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import type { loadCommunities } from '@/lib/data/reference-loaders';

type Community = Awaited<ReturnType<typeof loadCommunities>>[number];

export const Route = createFileRoute('/references/communities')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadCommunities()),
  component: CommunitiesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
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

function createCommunitiesConfig(
  items: Community[]
): ReferencePageConfig<Community> {
  return {
    routePath: '/references/communities',
    routeName: 'communities',
    title: 'communities',
    items,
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
        title={item.name}
        subtitle={truncateSnippet(item.description, 90)}
        rightContent={compareButton}
      />
    ),
    renderDetail: item => <CommunityDetail community={item} />,
    detailTitle: item => item.name,
    getCopyText: getCommunityCopyText,
    getCompareItem: item => ({ id: item.name, name: item.name, data: item }),
    renderComparison: (items: ComparisonItem<Community>[]) => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn key={item.id} title={item.name}>
            <CommunityDetail community={item.data} />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Communities',
  };
}

// ─── Main Page ───

function CommunitiesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createCommunitiesConfig);
  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}

// ─── Detail ───

function CommunityDetail({ community }: { community: Community }) {
  const accent = communityAccents[community.name] ?? defaultAccent;

  return (
    <DetailBody>
      <DetailSection title="Overview">
        <DetailProse>{community.description}</DetailProse>
      </DetailSection>

      <DetailSection title="Common traits">
        <div className="flex flex-wrap gap-1.5">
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
      </DetailSection>

      <DetailSection title="Community feature">
        <p className="text-sm font-semibold">{community.feature.name}</p>
        <DetailProse>{community.feature.description}</DetailProse>
      </DetailSection>
    </DetailBody>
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
