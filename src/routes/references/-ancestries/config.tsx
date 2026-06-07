import type * as React from 'react';

import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  MetaBadge,
  type ReferencePageConfig,
} from '@/components/references/browser';
import { cn } from '@/lib/utils';
import {
  ancestryFeatureBadgeColors,
  ancestryGradients,
  defaultAncestryGradient,
} from '@/lib/utils/reference-colors';

import { AncestryDetail, AncestryDetailMeta } from './detail';
import {
  type Ancestry,
  filterAncestries,
  getAncestryCopyText,
  getAncestryId,
  SORTERS,
} from './helpers';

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

export function createAncestriesConfig(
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
