import type * as React from 'react';

import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  getEnvironmentTypeTooltip,
  getTierValueHint,
  MetaBadge,
  type ReferencePageConfig,
  truncateSnippet,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { TIERS } from '@/lib/constants';
import { tierColors } from '@/lib/utils/tier-colors';

import { defaultBadgeColor, typeColors } from './constants';
import { EnvironmentDetail, EnvironmentDetailMeta } from './detail';
import {
  type EnvironmentItem,
  filterEnvironments,
  formatDifficulty,
  generateEnvironmentFilterChips,
  getEnvironmentCopyText,
  getEnvironmentId,
  groupEnvironments,
} from './helpers';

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

export function createEnvironmentsConfig(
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
      generateChips: generateEnvironmentFilterChips,
      apply: filterEnvironments,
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
