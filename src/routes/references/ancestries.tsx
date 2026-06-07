// Ancestries reference page — Browser pattern

import { createFileRoute } from '@tanstack/react-router';
import { Users } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import { ReferencePageSkeleton } from '@/components/references';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  DetailBody,
  DetailMeta,
  DetailProse,
  DetailSection,
  MetaBadge,
  type ReferencePageConfig,
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { Badge } from '@/components/ui/badge';
import type { loadAncestries } from '@/lib/data/reference-loaders';
import { cn } from '@/lib/utils';
import {
  ancestryFeatureBadgeColors,
  ancestryGradients,
  defaultAncestryGradient,
} from '@/lib/utils/reference-colors';

export const Route = createFileRoute('/references/ancestries')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadAncestries()),
  component: AncestriesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z
        .enum(['name', 'primary', 'secondary'])
        .optional()
        .catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

type Ancestry = Awaited<ReturnType<typeof loadAncestries>>[number];
type SortKey = 'name' | 'primary' | 'secondary';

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

function AncestryDetailMeta({ ancestry }: { ancestry: Ancestry }) {
  return (
    <DetailMeta>
      <MetaBadge variant="outline">{ancestry.heightRange}</MetaBadge>
      <MetaBadge variant="outline">{ancestry.lifespan}</MetaBadge>
    </DetailMeta>
  );
}

function AncestryDetail({ ancestry }: { ancestry: Ancestry }) {
  return (
    <DetailBody>
      <DetailSection title="Overview">
        <DetailProse>{ancestry.description}</DetailProse>
      </DetailSection>

      <DetailSection title="Physical characteristics">
        <div className="flex flex-wrap gap-1.5">
          {ancestry.physicalCharacteristics.map((char, idx) => (
            <Badge key={idx} variant="outline" className="bg-muted/50">
              {char}
            </Badge>
          ))}
        </div>
      </DetailSection>

      <DetailSection
        title="Primary feature"
        className="rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-4"
      >
        <p className="text-sm font-semibold">{ancestry.primaryFeature.name}</p>
        <DetailProse>{ancestry.primaryFeature.description}</DetailProse>
      </DetailSection>

      <DetailSection
        title="Secondary feature"
        className="rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-4"
      >
        <p className="text-sm font-semibold">
          {ancestry.secondaryFeature.name}
        </p>
        <DetailProse>{ancestry.secondaryFeature.description}</DetailProse>
      </DetailSection>
    </DetailBody>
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
      colorStripe={cn(
        'bg-gradient-to-b',
        ancestryGradients[item.name] ?? defaultAncestryGradient
      )}
      icon={<Users className="size-4 text-teal-500" />}
      title={item.name}
      subtitle={`${item.heightRange} · ${item.lifespan}`}
      badges={
        <>
          <MetaBadge
            compact
            variant="outline"
            className={ancestryFeatureBadgeColors.primary}
            title={item.primaryFeature.name}
          >
            {item.primaryFeature.name}
          </MetaBadge>
          <MetaBadge
            compact
            variant="outline"
            className={ancestryFeatureBadgeColors.secondary}
            title={item.secondaryFeature.name}
          >
            {item.secondaryFeature.name}
          </MetaBadge>
        </>
      }
      rightContent={compareButton}
    />
  );
}

// ─── Page config ───

function createAncestriesConfig(
  items: Ancestry[]
): ReferencePageConfig<Ancestry> {
  return {
    routePath: '/references/ancestries',
    routeName: 'ancestries',
    title: 'ancestries',
    items,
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
    detailSubtitle: item =>
      `${item.primaryFeature.name} · ${item.secondaryFeature.name}`,
    detailMeta: item => <AncestryDetailMeta ancestry={item} />,
    getCopyText: getAncestryCopyText,
    getCompareItem: item => ({ id: item.name, name: item.name, data: item }),
    renderComparison: items => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            subtitle={`${item.data.heightRange} · ${item.data.lifespan}`}
            meta={<AncestryDetailMeta ancestry={item.data} />}
          >
            <AncestryDetail ancestry={item.data} />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Ancestries',
  };
}

function AncestriesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createAncestriesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
