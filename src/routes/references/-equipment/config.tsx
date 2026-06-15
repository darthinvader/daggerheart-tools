import {
  CompareColumn,
  CompareGrid,
  getReferenceEquipmentTooltip,
  getTierValueHint,
  MetaBadge,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { GearBazaarRowShell } from '@/components/shared/gear-bazaar';
import type { AnyItem, PrimaryWeapon, SecondaryWeapon } from '@/lib/schemas/equipment';
import type { ItemCategory } from '@/lib/schemas/homebrew';
import { tierColors } from '@/lib/utils/tier-colors';

import { traitColors } from './constants';
import { EquipmentDetailMeta, ItemDetail } from './detail';
import {
  EQUIPMENT_SORTERS,
  filterItems,
  generateFilterChips,
  getDetailCopyText,
  getEquipmentId,
  getItemSubtitle,
  groupItems,
} from './helpers';
import type { EquipmentItem } from './types';

const TYPE_CATEGORY: Record<EquipmentItem['type'], ItemCategory> = {
  primary: 'Weapon Modification',
  secondary: 'Weapon Modification',
  armor: 'Armor Modification',
  wheelchair: 'Relic',
};

function equipmentStub(item: EquipmentItem): AnyItem {
  return {
    name: item.data.name,
    category: TYPE_CATEGORY[item.type],
  } as AnyItem;
}

function EquipmentListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: EquipmentItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const { type, data } = item;
  const stub = equipmentStub(item);
  const subtitle = getItemSubtitle(item);

  return (
    <GearBazaarRowShell
      id={getEquipmentId(item)}
      item={stub}
      selected={isSelected}
      onActivate={onClick}
      actions={compareButton}
    >
      <div className="gear-bazaar-row-title-line">
        <span className="gear-bazaar-row-title">{data.name}</span>
      </div>
      <div className="gear-bazaar-row-meta">
        <MetaBadge
          compact
          hint={getTierValueHint(data.tier)}
          className={tierColors[data.tier]}
          variant="outline"
        >
          T{data.tier}
        </MetaBadge>
        {type === 'armor' ? (
          <MetaBadge compact variant="outline">
            Armor
          </MetaBadge>
        ) : type === 'wheelchair' ? (
          <MetaBadge compact variant="outline">
            Wheelchair
          </MetaBadge>
        ) : (
          <MetaBadge
            compact
            hint={getReferenceEquipmentTooltip(
              (data as PrimaryWeapon | SecondaryWeapon).trait
            )}
            variant="outline"
            className={
              traitColors[(data as PrimaryWeapon | SecondaryWeapon).trait]
            }
          >
            {(data as PrimaryWeapon | SecondaryWeapon).trait}
          </MetaBadge>
        )}
      </div>
      {subtitle ? (
        <p className="gear-bazaar-row-snippet">{subtitle}</p>
      ) : null}
    </GearBazaarRowShell>
  );
}

export function createEquipmentConfig(
  items: EquipmentItem[]
): ReferencePageConfig<EquipmentItem> {
  return {
    routePath: '/references/equipment',
    routeName: 'equipment',
    title: 'equipment',
    items,
    getId: getEquipmentId,
    getName: item => item.data.name,
    sortOptions: [
      { key: 'name', label: 'Name', sort: EQUIPMENT_SORTERS.name },
      { key: 'tier', label: 'Tier', sort: EQUIPMENT_SORTERS.tier },
      { key: 'type', label: 'Type', sort: EQUIPMENT_SORTERS.type },
      { key: 'trait', label: 'Trait', sort: EQUIPMENT_SORTERS.trait },
    ],
    defaultSortKey: 'name',
    filterConfig: {
      generateChips: generateFilterChips,
      apply: filterItems,
    },
    groupBy: groupItems,
    renderListItem: ({ item, isSelected, onClick, compareButton }) => (
      <EquipmentListItem
        item={item}
        isSelected={isSelected}
        onClick={onClick}
        compareButton={compareButton}
      />
    ),
    renderDetail: item => <ItemDetail item={item} />,
    detailTitle: item => item.data.name,
    detailMeta: item => <EquipmentDetailMeta item={item} />,
    detailSubtitle: item => getItemSubtitle(item),
    getCopyText: getDetailCopyText,
    getCompareItem: item => ({
      id: getEquipmentId(item),
      name: item.data.name,
      data: item,
    }),
    renderComparison: (items: ComparisonItem<EquipmentItem>[]) => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            subtitle={getItemSubtitle(item.data)}
            meta={<EquipmentDetailMeta item={item.data} />}
          >
            <ItemDetail item={item.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Equipment',
  };
}
