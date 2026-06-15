import { GoldPriceBadge } from '@/components/gold/gold-price-badge';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import {
  getReferenceEquipmentTooltip,
  getTierValueHint,
} from '@/components/references/browser/reference-tooltips';
import { GearBazaarRowShell } from '@/components/shared/gear-bazaar';
import { estimateWornGearPriceHandfuls } from '@/lib/equipment/worn-gear-pricing';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem } from '@/lib/schemas/equipment';
import type { ItemCategory } from '@/lib/schemas/homebrew';
import { traitBadgeColors } from '@/lib/utils/reference-colors';
import { tierColors } from '@/lib/utils/tier-colors';

import {
  type EquipmentPickerKind,
  formatPickerDamage,
} from './equipment-picker-filters';

type WeaponRow = {
  name: string;
  tier: string;
  trait: string;
  range: string;
  damage: { count: number; diceType: number; modifier: number; type: string };
};

type ArmorRow = {
  name: string;
  tier: string;
  armorType?: string;
  baseScore: number;
  evasionModifier: number;
};

const PICKER_CATEGORY: Record<EquipmentPickerKind, ItemCategory> = {
  weapon: 'Weapon Modification',
  armor: 'Armor Modification',
  wheelchair: 'Relic',
  custom: 'Utility',
};

type GoldDisplayPrefs = Pick<Gold, 'displayDenomination' | 'showCoins'>;

interface EquipmentPickerItemRowProps<T extends { name: string }> {
  item: T;
  isSelected: boolean;
  onSelect: () => void;
  kind: EquipmentPickerKind;
  dense?: boolean;
  goldDisplay?: GoldDisplayPrefs;
}

function weaponSnippet(item: WeaponRow) {
  return `${formatPickerDamage(item.damage)} · ${item.trait} · ${item.range}`;
}

function armorSnippet(item: ArmorRow) {
  const ev =
    item.evasionModifier >= 0
      ? `+${item.evasionModifier}`
      : `${item.evasionModifier}`;
  return `Score ${item.baseScore} · EV ${ev}`;
}

function pickerStub(name: string, kind: EquipmentPickerKind): AnyItem {
  return { name, category: PICKER_CATEGORY[kind] } as AnyItem;
}

export function EquipmentPickerItemRow<T extends { name: string }>({
  item,
  isSelected,
  onSelect,
  kind,
  dense,
  goldDisplay,
}: EquipmentPickerItemRowProps<T>) {
  const tier = (item as { tier?: string }).tier ?? '1';
  const stub = pickerStub(item.name, kind);

  const snippet =
    kind === 'custom'
      ? ((item as { slotName?: string }).slotName ?? undefined)
      : kind === 'armor'
        ? armorSnippet(item as unknown as ArmorRow)
        : weaponSnippet(item as unknown as WeaponRow);

  const trait =
    kind === 'armor' || kind === 'custom'
      ? undefined
      : (item as unknown as WeaponRow).trait;

  const priceHandfuls =
    goldDisplay && kind !== 'custom'
      ? estimateWornGearPriceHandfuls(tier)
      : undefined;

  return (
    <GearBazaarRowShell
      id={item.name}
      item={stub}
      selected={isSelected}
      onActivate={onSelect}
      actions={
        priceHandfuls != null && goldDisplay ? (
          <GoldPriceBadge
            priceHandfuls={priceHandfuls}
            gold={goldDisplay}
            className="gear-bazaar-row-price"
          />
        ) : undefined
      }
    >
      <div className="gear-bazaar-row-title-line">
        <span className="gear-bazaar-row-title">{item.name}</span>
      </div>
      <div className="gear-bazaar-row-meta">
        <MetaBadge
          compact
          hint={getTierValueHint(tier)}
          className={tierColors[tier]}
          variant="outline"
        >
          T{tier}
        </MetaBadge>
        {kind === 'armor' && (item as unknown as ArmorRow).armorType ? (
          <MetaBadge compact variant="outline">
            {(item as unknown as ArmorRow).armorType}
          </MetaBadge>
        ) : null}
        {trait ? (
          <MetaBadge
            compact
            hint={getReferenceEquipmentTooltip(trait)}
            variant="outline"
            className={traitBadgeColors[trait]}
          >
            {trait}
          </MetaBadge>
        ) : null}
      </div>
      {!dense && snippet ? (
        <p className="gear-bazaar-row-snippet">{snippet}</p>
      ) : null}
    </GearBazaarRowShell>
  );
}
