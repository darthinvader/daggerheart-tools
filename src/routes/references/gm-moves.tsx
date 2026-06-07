// GM Moves reference page — Browser pattern

import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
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
  getGmMoveCategoryTooltip,
  MetaBadge,
  type ReferencePageConfig,
  ReferenceRoutePage,
  truncateSnippet,
  useLoaderReferenceConfig,
} from '@/components/references/browser';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { GM_MOVE_CATEGORIES, type GMMove } from '@/lib/data/gm-moves';

export const Route = createFileRoute('/references/gm-moves')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadGmMoves()),
  component: GMMovesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'category']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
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

function GMMoveDetailMeta({ move }: { move: GMMove }) {
  return (
    <DetailMeta>
      <MetaBadge
        hint={getGmMoveCategoryTooltip(move.category)}
        variant="outline"
        className={categoryColors[move.category]}
      >
        {categoryLabels[move.category]} Move
      </MetaBadge>
    </DetailMeta>
  );
}

function GMMoveDetail({ move }: { move: GMMove }) {
  return (
    <DetailBody>
      <DetailSection title="Description">
        <DetailProse>{move.description}</DetailProse>
      </DetailSection>

      <DetailSection title="When to use">
        <DetailProse>{categoryWhenToUse[move.category]}</DetailProse>
      </DetailSection>

      {move.examples && move.examples.length > 0 && (
        <DetailSection title="Examples">
          <DetailList items={move.examples} />
        </DetailSection>
      )}
    </DetailBody>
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
      title={item.name}
      subtitle={truncateSnippet(item.description, 90)}
      badges={
        <MetaBadge
          compact
          hint={getGmMoveCategoryTooltip(item.category)}
          variant="outline"
          className={catColor}
        >
          {catLabel}
        </MetaBadge>
      }
      rightContent={compareButton}
    />
  );
}

// ─── Config ───

function createGmMovesConfig(items: GMMove[]): ReferencePageConfig<GMMove> {
  return {
    routePath: '/references/gm-moves',
    routeName: 'gm-moves',
    title: 'moves',
    items,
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
    detailMeta: item => <GMMoveDetailMeta move={item} />,
    detailSubtitle: item => `${categoryLabels[item.category]} Move`,
    getCopyText: getGMMoveCopyText,
    getCompareItem: item => ({
      id: getMoveId(item),
      name: item.name,
      data: item,
    }),
    renderComparison: items => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            meta={<GMMoveDetailMeta move={item.data} />}
          >
            <GMMoveDetail move={item.data} />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Moves',
  };
}

// ─── Main Page ───

function GMMovesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createGmMovesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
