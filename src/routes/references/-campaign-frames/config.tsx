import { getComplexityInfo } from '@/components/campaign-detail/campaign-utils';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  MetaBadge,
  type ReferencePageConfig,
  truncateSnippet,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';

import { defaultAccent, frameAccents } from './constants';
import { CampaignFrameDetail, CampaignFrameDetailMeta } from './detail';
import {
  type CampaignFrameTemplate,
  filterCampaignFrames,
  generateCampaignFrameFilterChips,
  getCampaignFrameCopyText,
  getCampaignFrameSearchText,
  groupCampaignFrames,
} from './helpers';

export function createCampaignFramesConfig(
  items: CampaignFrameTemplate[]
): ReferencePageConfig<CampaignFrameTemplate> {
  return {
    routePath: '/references/campaign-frames',
    routeName: 'campaign-frames',
    title: 'campaign frames',
    items,
    getId: frame => frame.id,
    getName: frame => frame.name,
    getSearchText: getCampaignFrameSearchText,
    sortOptions: [
      {
        key: 'name',
        label: 'Name',
        sort: (a, b) => a.name.localeCompare(b.name),
      },
      {
        key: 'complexity',
        label: 'Complexity',
        sort: (a, b) => a.complexity.localeCompare(b.complexity),
      },
    ],
    defaultSortKey: 'name',
    groupBy: groupCampaignFrames,
    filterConfig: {
      generateChips: generateCampaignFrameFilterChips,
      apply: filterCampaignFrames,
    },
    renderListItem: ({ item, isSelected, onClick, compareButton }) => {
      const accent = frameAccents[item.id] ?? defaultAccent;
      const complexity = getComplexityInfo(item.complexity);

      return (
        <CompactListItem
          id={item.id}
          isSelected={isSelected}
          onClick={onClick}
          colorStripe={accent.stripe}
          title={item.name}
          subtitle={truncateSnippet(item.pitch, 90)}
          badges={
            <MetaBadge
              compact
              hint={complexity.description}
              variant="outline"
              className={`${accent.bg} ${accent.text} ${accent.border}`}
            >
              {complexity.label}
            </MetaBadge>
          }
          rightContent={compareButton}
        />
      );
    },
    renderDetail: item => <CampaignFrameDetail frame={item} />,
    detailTitle: item => item.name,
    detailMeta: item => <CampaignFrameDetailMeta frame={item} />,
    getCopyText: getCampaignFrameCopyText,
    getCompareItem: item => ({ id: item.id, name: item.name, data: item }),
    renderComparison: (
      compareItems: ComparisonItem<CampaignFrameTemplate>[]
    ) => (
      <CompareGrid>
        {compareItems.map(item => (
          <CompareColumn key={item.id} title={item.name}>
            <CampaignFrameDetail frame={item.data} />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Campaign Frames',
  };
}
