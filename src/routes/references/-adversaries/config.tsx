import type * as React from 'react';

import { roleColors } from '@/components/homebrew/homebrew-list-config';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  getAdversaryRoleTooltip,
  getTierValueHint,
  MetaBadge,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { TIERS } from '@/lib/constants';
import { tierColors } from '@/lib/utils/tier-colors';

import { defaultBadgeColor } from './constants';
import { AdversaryDetail, AdversaryDetailMeta } from './detail';
import {
  type AdversaryItem,
  filterAdversaries,
  generateAdversaryFilterChips,
  getAdversaryCopyText,
  getAdversaryId,
  groupAdversaries,
} from './helpers';

function AdversaryListItem({
  adversary,
  isSelected,
  onClick,
  compareButton,
}: {
  adversary: AdversaryItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const tierBadge = tierColors[adversary.tier] ?? defaultBadgeColor;
  const roleBadge = roleColors[adversary.role] ?? defaultBadgeColor;

  return (
    <CompactListItem
      id={getAdversaryId(adversary)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe="bg-red-500"
      title={adversary.name}
      subtitle={`HP ${adversary.hp} · Stress ${adversary.stress} · Diff. ${adversary.difficulty} · ${adversary.attack.modifier} ${adversary.attack.name}`}
      badges={
        <>
          <MetaBadge
            compact
            hint={getTierValueHint(adversary.tier)}
            variant="outline"
            className={tierBadge}
          >
            Tier {adversary.tier}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getAdversaryRoleTooltip(adversary.role)}
            variant="outline"
            className={roleBadge}
          >
            {adversary.role}
          </MetaBadge>
        </>
      }
      rightContent={compareButton}
    />
  );
}

export function createAdversariesConfig(
  items: AdversaryItem[]
): ReferencePageConfig<AdversaryItem> {
  return {
    routePath: '/references/adversaries',
    routeName: 'adversaries',
    title: 'adversaries',
    items,
    getId: getAdversaryId,
    getName: item => item.name,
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
        key: 'role',
        label: 'Role',
        sort: (a, b) => a.role.localeCompare(b.role),
      },
    ],
    defaultSortKey: 'name',
    filterConfig: {
      generateChips: generateAdversaryFilterChips,
      apply: filterAdversaries,
    },
    groupBy: groupAdversaries,
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <AdversaryListItem
        adversary={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <AdversaryDetail adversary={item} />,
    detailTitle: item => item.name,
    detailSubtitle: item =>
      `D ${item.difficulty} · HP ${item.hp} · ${item.attack.modifier} ${item.attack.name}`,
    detailMeta: item => <AdversaryDetailMeta adversary={item} />,
    getCopyText: getAdversaryCopyText,
    getCompareItem: item => ({
      id: getAdversaryId(item),
      name: item.name,
      data: item,
    }),
    renderComparison: (items: ComparisonItem<AdversaryItem>[]) => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            subtitle={`D ${item.data.difficulty} · HP ${item.data.hp} · S ${item.data.stress}`}
            meta={<AdversaryDetailMeta adversary={item.data} />}
          >
            <AdversaryDetail adversary={item.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Adversaries',
  };
}
