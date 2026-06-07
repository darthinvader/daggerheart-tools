import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  getRarityTooltip,
  MetaBadge,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import {
  defaultRarityBadgeColor,
  rarityBadgeColors,
} from '@/lib/utils/reference-colors';

import {
  categoryColorStripe,
  categoryLabels,
  categoryTooltips,
} from './constants';
import { InventoryDetail, InventoryDetailMeta } from './detail';
import {
  applyInventoryFilters,
  getInventoryId,
  getInventoryName,
  getItemCopyText,
  getItemSubtitle,
  groupInventoryForList,
  INVENTORY_SORTERS,
} from './helpers';
import type { InventoryItem } from './types';

function InventoryListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: InventoryItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const rarityColor =
    rarityBadgeColors[item.data.rarity] ?? defaultRarityBadgeColor;

  return (
    <CompactListItem
      id={getInventoryId(item)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={categoryColorStripe[item.type] ?? 'bg-gray-500'}
      title={item.data.name}
      subtitle={getItemSubtitle(item)}
      badges={
        <>
          <MetaBadge
            compact
            hint={categoryTooltips[item.type]}
            variant="outline"
          >
            {categoryLabels[item.type]}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getRarityTooltip(item.data.rarity)}
            variant="outline"
            className={`${rarityColor.bg} ${rarityColor.text} ${rarityColor.border}`}
          >
            {item.data.rarity}
          </MetaBadge>
        </>
      }
      rightContent={compareButton}
    />
  );
}

const CATEGORY_CHIPS = [
  { id: 'cat:utility', label: 'Utility Items' },
  { id: 'cat:consumable', label: 'Consumables' },
  { id: 'cat:potion', label: 'Potions' },
  { id: 'cat:relic', label: 'Relics' },
  { id: 'cat:weapon-mod', label: 'Weapon Mods' },
  { id: 'cat:armor-mod', label: 'Armor Mods' },
  { id: 'cat:recipe', label: 'Recipes' },
] as const;

const RARITIES = ['Common', 'Uncommon', 'Rare', 'Legendary'] as const;

export function createInventoryConfig(
  items: InventoryItem[]
): ReferencePageConfig<InventoryItem> {
  return {
    routePath: '/references/inventory',
    routeName: 'inventory',
    title: 'items',
    items,
    getId: getInventoryId,
    getName: getInventoryName,
    sortOptions: [
      { key: 'name', label: 'Name', sort: INVENTORY_SORTERS.name },
      { key: 'type', label: 'Type', sort: INVENTORY_SORTERS.type },
      { key: 'rarity', label: 'Rarity', sort: INVENTORY_SORTERS.rarity },
    ],
    defaultSortKey: 'name',
    filterConfig: {
      generateChips: (_items, activeFilters) => [
        ...CATEGORY_CHIPS.map(chip => ({
          ...chip,
          active: activeFilters.has(chip.id),
        })),
        ...RARITIES.map(rarity => ({
          id: `rarity:${rarity}`,
          label: rarity,
          active: activeFilters.has(`rarity:${rarity}`),
        })),
      ],
      apply: applyInventoryFilters,
    },
    groupBy: groupInventoryForList,
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <InventoryListItem
        item={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <InventoryDetail item={item} />,
    detailTitle: item => item.data.name,
    detailSubtitle: item =>
      `${categoryLabels[item.type]} · ${item.data.rarity}`,
    detailMeta: item => <InventoryDetailMeta item={item} />,
    getCopyText: getItemCopyText,
    getCompareItem: item => ({
      id: getInventoryId(item),
      name: item.data.name,
      data: item,
    }),
    renderComparison: (compareItems: ComparisonItem<InventoryItem>[]) => (
      <CompareGrid>
        {compareItems.map(ci => (
          <CompareColumn key={ci.id} title={ci.name}>
            <InventoryDetail item={ci.data} />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Items',
  };
}
