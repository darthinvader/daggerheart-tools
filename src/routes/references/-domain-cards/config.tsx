import type * as React from 'react';
import { useMemo } from 'react';

import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  getCardLevelValueHint,
  getCardTypeTooltip,
  getDomainTooltip,
  MetaBadge,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import type { DomainCard } from '@/lib/schemas/domains';
import { cn } from '@/lib/utils';
import { getCardCosts } from '@/lib/utils/card-costs';

import {
  cardTypeColors,
  defaultDomainColor,
  domainColors,
  levelColors,
} from './constants';
import { CardDetail, CardDetailMeta, DomainCardListCosts } from './detail';
import {
  filterDomainCards,
  generateDomainCardFilterChips,
  getCardId,
  getDomainCardCopyText,
  groupByDomain,
} from './helpers';

function DomainCardListItem({
  card,
  isSelected,
  onClick,
  compareButton,
}: {
  card: DomainCard;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const domainColor = domainColors[card.domain] ?? defaultDomainColor;
  const costs = useMemo(() => getCardCosts(card), [card]);

  return (
    <CompactListItem
      id={getCardId(card)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={cn('bg-gradient-to-b', domainColor.gradient)}
      title={card.name}
      badges={
        <>
          <MetaBadge
            compact
            hint={getDomainTooltip(card.domain)}
            variant="outline"
            className={cn(domainColor.bg, domainColor.text, domainColor.border)}
          >
            {card.domain}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getCardLevelValueHint(card.level)}
            variant="outline"
            className={levelColors[card.level] ?? 'bg-gray-500/20'}
          >
            Lv {card.level}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getCardTypeTooltip(card.type)}
            variant="outline"
            className={cardTypeColors[card.type]}
          >
            {card.type}
          </MetaBadge>
          <DomainCardListCosts costs={costs} />
        </>
      }
      rightContent={compareButton}
    />
  );
}

export function createDomainCardsConfig(
  items: DomainCard[]
): ReferencePageConfig<DomainCard> {
  return {
    routePath: '/references/domain-cards',
    routeName: 'domain-cards',
    title: 'cards',
    items,
    getId: getCardId,
    getName: card => card.name,
    sortOptions: [
      {
        key: 'name',
        label: 'Name',
        sort: (a, b) => a.name.localeCompare(b.name),
      },
      {
        key: 'domain',
        label: 'Domain',
        sort: (a, b) => {
          const c = a.domain.localeCompare(b.domain);
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
      {
        key: 'level',
        label: 'Level',
        sort: (a, b) => {
          const c = a.level - b.level;
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
      {
        key: 'type',
        label: 'Type',
        sort: (a, b) => {
          const c = a.type.localeCompare(b.type);
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
    ],
    defaultSortKey: 'domain',
    filterConfig: {
      generateChips: generateDomainCardFilterChips,
      apply: filterDomainCards,
    },
    groupBy: groupByDomain,
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <DomainCardListItem
        card={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <CardDetail card={item} />,
    detailTitle: item => item.name,
    detailSubtitle: item =>
      `Level ${item.level} \u00b7 ${item.type} \u00b7 ${item.domain}`,
    detailMeta: item => <CardDetailMeta card={item} />,
    getCopyText: getDomainCardCopyText,
    getCompareItem: item => ({
      id: getCardId(item),
      name: item.name,
      data: item,
    }),
    renderComparison: (items: ComparisonItem<DomainCard>[]) => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            subtitle={`Level ${item.data.level} · ${item.data.type}`}
            meta={<CardDetailMeta card={item.data} />}
          >
            <CardDetail card={item.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Domain Cards',
  };
}
