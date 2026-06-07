import type * as React from 'react';

import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  getGmMoveCategoryTooltip,
  MetaBadge,
  type ReferencePageConfig,
  truncateSnippet,
} from '@/components/references/browser';
import type { GMMove } from '@/lib/data/gm-moves';

import { categoryColors, categoryLabels, categoryOrder } from './constants';
import { GMMoveDetail, GMMoveDetailMeta } from './detail';
import { filterGmMoves, getGMMoveCopyText, getMoveId } from './helpers';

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

export function createGmMovesConfig(
  items: GMMove[]
): ReferencePageConfig<GMMove> {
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
      apply: filterGmMoves,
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
