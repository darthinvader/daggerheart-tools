import type * as React from 'react';

import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  getDomainTooltip,
  MetaBadge,
  type ReferencePageConfig,
  truncateSnippet,
} from '@/components/references/browser';
import {
  filterBySearchText,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';
import type { ComparisonItem } from '@/components/references/compare-context';
import type { GameClass } from '@/lib/data/classes/types';
import { ALL_KNOWN_DOMAINS } from '@/lib/schemas/core';
import { cn } from '@/lib/utils';
import { domainBadgeColors } from '@/lib/utils/reference-colors';

import { ClassDetail, ClassDetailMeta } from './detail';

const classGradients: Record<string, string> = {
  Bard: 'from-pink-500 to-rose-600',
  Druid: 'from-green-500 to-emerald-600',
  Guardian: 'from-slate-500 to-zinc-600',
  Ranger: 'from-lime-500 to-green-600',
  Rogue: 'from-purple-500 to-violet-600',
  Seraph: 'from-yellow-400 to-amber-500',
  Sorcerer: 'from-red-500 to-orange-600',
  Warrior: 'from-red-600 to-rose-700',
  Wizard: 'from-blue-500 to-indigo-600',
};

function getClassSearchText(gameClass: GameClass): string {
  return [
    gameClass.name,
    gameClass.description,
    ...gameClass.domains,
    ...gameClass.subclasses.map(s => s.name),
  ]
    .join(' ')
    .toLowerCase();
}

function filterClassesByDomain(
  items: GameClass[],
  activeFilters: Set<string>
): GameClass[] {
  const { domain: activeDomains } = parseFilterChips(activeFilters, ['domain']);
  if (activeDomains.size === 0) return items;
  return items.filter(gameClass =>
    gameClass.domains.some(domain => activeDomains.has(domain))
  );
}

function buildDomainFilterChips(
  items: GameClass[],
  activeFilters: Set<string>
) {
  const counts = Object.fromEntries(
    ALL_KNOWN_DOMAINS.map(domain => [domain, 0])
  ) as Record<string, number>;

  for (const gameClass of items) {
    for (const domain of gameClass.domains) {
      counts[domain] = (counts[domain] ?? 0) + 1;
    }
  }

  return ALL_KNOWN_DOMAINS.map(domain => ({
    id: `domain:${domain}`,
    label: `${domain} (${counts[domain]})`,
    active: activeFilters.has(`domain:${domain}`),
  }));
}

function ClassListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: GameClass;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  return (
    <CompactListItem
      id={item.name}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={cn(
        'bg-gradient-to-b',
        classGradients[item.name] ?? 'from-gray-500 to-slate-600'
      )}
      title={item.name}
      subtitle={truncateSnippet(item.description, 90)}
      badges={
        <>
          <MetaBadge
            compact
            hint={`${item.startingHitPoints} starting HP at level 1.`}
            variant="outline"
          >
            {item.startingHitPoints} HP
          </MetaBadge>
          <MetaBadge
            compact
            hint={`${item.startingEvasion} starting Evasion — adversaries need d20 + modifier ≥ this at level 1.`}
            variant="outline"
          >
            {item.startingEvasion} EV
          </MetaBadge>
          {item.domains.map(domain => (
            <MetaBadge
              key={domain}
              compact
              hint={getDomainTooltip(domain)}
              variant="outline"
              className={domainBadgeColors[domain] ?? 'bg-muted'}
            >
              {domain}
            </MetaBadge>
          ))}
        </>
      }
      rightContent={compareButton}
    />
  );
}

export function createClassesConfig(
  items: GameClass[]
): ReferencePageConfig<GameClass> {
  return {
    routePath: '/references/classes',
    routeName: 'classes',
    title: 'classes',
    items,
    getId: item => item.name,
    getName: item => item.name,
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
          const c = a.domains[0].localeCompare(b.domains[0]);
          return c === 0 ? a.name.localeCompare(b.name) : c;
        },
      },
    ],
    defaultSortKey: 'name',
    filterConfig: {
      generateChips: (items, activeFilters) =>
        buildDomainFilterChips(items, activeFilters),
      apply: (items, search, activeFilters) => {
        const byDomain = filterClassesByDomain(items, activeFilters);
        return filterBySearchText(
          byDomain,
          search,
          getClassSearchText,
          undefined,
          gameClass => gameClass.name
        );
      },
    },
    groupBy: items => [{ label: 'Classes', items }],
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <ClassListItem
        item={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <ClassDetail gameClass={item} />,
    detailTitle: item => item.name,
    detailSubtitle: item => item.domains.join(' · '),
    detailMeta: item => <ClassDetailMeta gameClass={item} />,
    getCopyText: item =>
      `${item.name}\n${item.domains.join(' · ')}\nHP ${item.startingHitPoints} · EV ${item.startingEvasion}\n\n${item.description}`,
    getCompareItem: item => ({ id: item.name, name: item.name, data: item }),
    renderComparison: (compareItems: ComparisonItem<GameClass>[]) => (
      <CompareGrid>
        {compareItems.map(ci => (
          <CompareColumn
            key={ci.id}
            title={ci.name}
            subtitle={`${ci.data.startingHitPoints} HP · ${ci.data.startingEvasion} EV`}
            meta={<ClassDetailMeta gameClass={ci.data} />}
          >
            <ClassDetail gameClass={ci.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Classes',
  };
}
