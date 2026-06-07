// Environments reference page — Browser pattern

import { createFileRoute } from '@tanstack/react-router';
import * as React from 'react';
import { z } from 'zod';

import { ReferencePageSkeleton } from '@/components/references';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  DetailBody,
  DetailList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getEnvironmentTypeTooltip,
  getTierValueHint,
  HINT,
  MetaBadge,
  type ReferencePageConfig,
  ReferenceRoutePage,
  truncateSnippet,
  useLoaderReferenceConfig,
} from '@/components/references/browser';
import {
  filterBySearchText,
  matchesFilterSet,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import { TIERS } from '@/lib/constants';
import type { loadEnvironments } from '@/lib/data/reference-loaders';
import type { Environment } from '@/lib/schemas/environments';
import { tierColors } from '@/lib/utils/tier-colors';

export const Route = createFileRoute('/references/environments')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadEnvironments()),
  component: EnvironmentsReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'tier', 'type']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

type EnvironmentItem = Awaited<ReturnType<typeof loadEnvironments>>[number];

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

function EnvironmentDetailMeta({
  environment,
}: {
  environment: EnvironmentItem;
}) {
  return (
    <DetailMeta>
      <MetaBadge
        hint={getTierValueHint(environment.tier)}
        variant="outline"
        className={tierColors[environment.tier]}
      >
        Tier {environment.tier}
      </MetaBadge>
      <MetaBadge
        hint={getEnvironmentTypeTooltip(environment.type)}
        variant="outline"
        className={typeColors[environment.type]}
      >
        {environment.type}
      </MetaBadge>
    </DetailMeta>
  );
}

function EnvironmentDetail({
  environment,
  compare = false,
}: {
  environment: EnvironmentItem;
  compare?: boolean;
}) {
  const statsSection = (
    <DetailSection title="Scene stats" compare={compare}>
      <DetailStatGrid compare={compare}>
        <DetailStat
          label="Difficulty"
          value={formatDifficulty(environment.difficulty)}
          hint={HINT.difficulty}
          valueHint={`PCs need ${formatDifficulty(environment.difficulty)}+ on 2d12 + trait action rolls to overcome challenges here.`}
          compare={compare}
        />
        <DetailStat
          label="Impulses"
          value={environment.impulses.length}
          hint={HINT.impulses}
          valueHint={`${environment.impulses.length} impulse${environment.impulses.length === 1 ? '' : 's'} — see list below for what pushes this scene forward.`}
          compare={compare}
        />
      </DetailStatGrid>
      {environment.potentialAdversaries.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {environment.potentialAdversaries.map((a, i) => (
            <Badge key={i} variant="outline" className="text-xs">
              {a}
            </Badge>
          ))}
        </div>
      )}
    </DetailSection>
  );

  const impulsesSection =
    environment.impulses.length > 0 ? (
      <DetailSection title="Impulses" compare={compare}>
        <DetailList items={environment.impulses} />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Impulses" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  const featuresSection =
    environment.features.length > 0 ? (
      <DetailSection title="Features" compare={compare}>
        <DetailList
          items={environment.features.map(feature => formatFeature(feature))}
        />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Features" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  return (
    <DetailBody>
      {compare ? (
        <>
          {statsSection}
          <DetailSection title="Overview" compare={compare}>
            <DetailProse>{environment.description}</DetailProse>
          </DetailSection>
          {impulsesSection}
          {featuresSection}
        </>
      ) : (
        <>
          <DetailSection title="Overview">
            <DetailProse>{environment.description}</DetailProse>
          </DetailSection>
          {statsSection}
          {impulsesSection}
          {featuresSection}
        </>
      )}
    </DetailBody>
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
      title={item.name}
      subtitle={truncateSnippet(item.description, 90)}
      badges={
        <>
          <MetaBadge
            compact
            hint={getTierValueHint(item.tier)}
            variant="outline"
            className={tierBadge}
          >
            Tier {item.tier}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getEnvironmentTypeTooltip(item.type)}
            variant="outline"
            className={typeBadge}
          >
            {item.type}
          </MetaBadge>
          <MetaBadge
            compact
            hint={`PCs need ${formatDifficulty(item.difficulty)}+ on 2d12 + trait rolls here.`}
            variant="outline"
          >
            Diff. {formatDifficulty(item.difficulty)}
          </MetaBadge>
        </>
      }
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
  const { tier: activeTiers, type: activeTypes } = parseFilterChips(
    activeFilters,
    ['tier', 'type']
  );

  const filtered = items.filter(
    environment =>
      matchesFilterSet(activeTiers, environment.tier) &&
      matchesFilterSet(activeTypes, environment.type)
  );

  return filterBySearchText(filtered, search, getEnvironmentSearchText);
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

function createEnvironmentsConfig(
  items: EnvironmentItem[]
): ReferencePageConfig<EnvironmentItem> {
  return {
    routePath: '/references/environments',
    routeName: 'environments',
    title: 'environments',
    items,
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
    detailSubtitle: item =>
      `Difficulty ${formatDifficulty(item.difficulty)} · ${item.impulses.length} impulses`,
    detailMeta: item => <EnvironmentDetailMeta environment={item} />,
    getCopyText: getEnvironmentCopyText,
    getCompareItem: item => ({
      id: getEnvironmentId(item),
      name: item.name,
      data: item,
    }),
    renderComparison: (items: ComparisonItem<EnvironmentItem>[]) => (
      <CompareGrid>
        {items.map(ci => (
          <CompareColumn
            key={ci.id}
            title={ci.name}
            subtitle={`Difficulty ${formatDifficulty(ci.data.difficulty)} · ${ci.data.impulses.length} impulses`}
            meta={<EnvironmentDetailMeta environment={ci.data} />}
          >
            <EnvironmentDetail environment={ci.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Environments',
  };
}

// ─── Main Page ───

function EnvironmentsReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createEnvironmentsConfig);
  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
