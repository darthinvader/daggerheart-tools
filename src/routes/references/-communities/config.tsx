import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  type ReferencePageConfig,
  truncateSnippet,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';

import { CommunityDetail } from './detail';
import {
  type Community,
  getCommunityCopyText,
  getCommunitySearchText,
} from './helpers';

export function createCommunitiesConfig(
  items: Community[]
): ReferencePageConfig<Community> {
  return {
    routePath: '/references/communities',
    routeName: 'communities',
    title: 'communities',
    items,
    getId: c => c.name,
    getName: c => c.name,
    getSearchText: getCommunitySearchText,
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
