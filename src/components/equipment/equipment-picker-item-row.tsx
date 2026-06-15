import { Shield, Sword } from 'lucide-react';

import { GoldPriceBadge } from '@/components/gold/gold-price-badge';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import {
  getReferenceEquipmentTooltip,
  getTierValueHint,
} from '@/components/references/browser/reference-tooltips';
import { GearBazaarRow } from '@/components/shared/gear-bazaar';
import { estimateWornGearPriceHandfuls } from '@/lib/equipment/worn-gear-pricing';
import { Wheelchair } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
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

const GEAR_ICONS: Record<EquipmentPickerKind, typeof Sword> = {
  weapon: Sword,
  armor: Shield,
  wheelchair: Wheelchair,
  custom: Sword,
};

type GoldDisplayPrefs = Pick<Gold, 'displayDenomination' | 'showCoins'>;

interface EquipmentPickerItemRowProps<T extends { name: string }> {
  item: T;
  isSelected: boolean;
  onSelect: () => void;
  kind: EquipmentPickerKind;
  stripeClass?: string;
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

export function EquipmentPickerItemRow<T extends { name: string }>({
  item,
  isSelected,
  onSelect,
  kind,
  stripeClass = 'bg-slate-500',
  dense,
  goldDisplay,
}: EquipmentPickerItemRowProps<T>) {
  const tier = (item as { tier?: string }).tier ?? '1';
  const Icon = GEAR_ICONS[kind];

  const snippet =
    kind === 'custom'
      ? ((item as { slotName?: string }).slotName ?? undefined)
      : kind === 'armor'
        ? armorSnippet(item as unknown as ArmorRow)
        : weaponSnippet(item as unknown as WeaponRow);

  const trait =
    kind === 'armor' || kind === 'custom'
      ? undefined
      : (item as WeaponRow).trait;

  const meta = (
    <>
      <MetaBadge
        compact
        hint={getTierValueHint(tier)}
        className={tierColors[tier]}
        variant="outline"
      >
        T{tier}
      </MetaBadge>
      {kind === 'armor' && (item as ArmorRow).armorType ? (
        <MetaBadge compact variant="outline">
          {(item as ArmorRow).armorType}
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
    </>
  );

  const priceHandfuls =
    goldDisplay && kind !== 'custom'
      ? estimateWornGearPriceHandfuls(tier)
      : undefined;

  return (
    <GearBazaarRow
      id={item.name}
      name={item.name}
      stripeClass={stripeClass}
      icon={<Icon className="size-3.5" aria-hidden />}
      meta={meta}
      snippet={snippet}
      selected={isSelected}
      onClick={onSelect}
      dense={dense}
      rightContent={
        priceHandfuls != null && goldDisplay ? (
          <GoldPriceBadge
            priceHandfuls={priceHandfuls}
            gold={goldDisplay}
            className="gear-bazaar-row-price"
          />
        ) : undefined
      }
    />
  );
}
