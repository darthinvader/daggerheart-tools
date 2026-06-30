import { Backpack, Scroll } from 'lucide-react';
import type { TabProps } from '@/components/character-sheet/types';
import {
  getArmorData,
  getWeaponData,
  getWheelchairData,
} from '@/components/equipment/summary/data-helpers';
import type { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import type { CardUsageMap } from '@/lib/schemas/card-state';

import { CombatPanelScope } from './combat-item-collapse-context';
import { useCombatPanelSortedItems } from './combat-item-order-context';
import {
  CombatEmpty,
  CombatFlowList,
  CombatFlowRow,
  CombatPanel,
} from './combat-panel-ui';

interface CombatGearPanelsProps {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  playLoadout: ReturnType<typeof usePlayLoadoutHandlers>;
  tier: '1' | '2-4' | '5-7' | '8-10';
  classDomains: string[];
}

function formatUses(
  cardName: string,
  cardUsage?: CardUsageMap
): string | undefined {
  const usage = cardUsage?.[cardName];
  if (!usage?.maxUses || usage.maxUses <= 0) return undefined;
  const remaining = usage.usesRemaining ?? usage.maxUses;
  return `${remaining}/${usage.maxUses}`;
}

function formatWeaponMeta(
  weapon: ReturnType<typeof getWeaponData>
): string | undefined {
  if (weapon.isEmpty) return undefined;
  const parts = [
    weapon.damage,
    weapon.trait,
    weapon.range,
    weapon.burden,
  ].filter(Boolean);
  return parts.join(' · ') || undefined;
}

function formatArmorMeta(
  armor: ReturnType<typeof getArmorData>
): string | undefined {
  if (armor.isEmpty) return undefined;
  const parts: string[] = [];
  if (armor.baseScore != null) parts.push(`Score ${armor.baseScore}`);
  if (armor.major != null && armor.severe != null) {
    parts.push(`${armor.major}/${armor.severe}`);
  }
  if (armor.evasionMod)
    parts.push(`Evasion ${armor.evasionMod > 0 ? '+' : ''}${armor.evasionMod}`);
  return parts.join(' · ') || undefined;
}

function firstFeatureLine(
  features?: ReadonlyArray<{ name: string; description?: string }>,
  description?: string
): string | undefined {
  if (features?.[0]?.description) return features[0].description;
  if (features?.[0]?.name) return features[0].name;
  return description;
}

/** Active domain cards — readable rows with domain, level, uses, description. */
export function CombatLoadoutPanel({
  state,
  handlers: _handlers,
  playLoadout,
}: Pick<CombatGearPanelsProps, 'state' | 'handlers' | 'playLoadout'>) {
  const cards = (state.loadout.activeCards ?? []).filter(
    card => card.isActivated !== false
  );

  const { sortedItems: sortedCards, getReorderProps } =
    useCombatPanelSortedItems(cards, card => card.name);

  if (sortedCards.length === 0) {
    return (
      <CombatPanel className="combat-loadout-panel">
        <CombatEmpty
          icon={Scroll}
          title="No active cards"
          hint="Pick domain cards in the Domain section."
        />
      </CombatPanel>
    );
  }

  return (
    <CombatPanel className="combat-loadout-panel">
      <CombatFlowList variant="grid" itemCount={sortedCards.length}>
        {sortedCards.map((card, index) => {
          const usage = state.cardUsage?.[card.name];
          const uses = formatUses(card.name, state.cardUsage);
          const meta = [
            card.domain,
            `Lv ${card.level}`,
            card.type,
            (card.recallCost ?? card.hopeCost)
              ? `Recall ${card.recallCost ?? card.hopeCost}`
              : null,
          ]
            .filter(Boolean)
            .join(' · ');

          return (
            <CombatFlowRow
              key={card.name}
              itemKey={card.name}
              name={card.name}
              meta={meta}
              description={card.description}
              tone="card"
              usesLabel={uses}
              onUsesClick={
                uses && usage?.maxUses
                  ? () => {
                      const current = usage.usesRemaining ?? usage.maxUses ?? 0;
                      const next =
                        current > 0 ? current - 1 : (usage.maxUses ?? 0);
                      playLoadout.handleCardUsageChange(card.name, {
                        usesRemaining: next,
                      });
                    }
                  : undefined
              }
              {...getReorderProps(card.name, index)}
            />
          );
        })}
      </CombatFlowList>
    </CombatPanel>
  );
}

type SlotSpec = {
  id: string;
  label: string;
  name: string;
  meta?: string;
  description?: string;
};

function hasCustomSlotContent(
  slot: NonNullable<
    CombatGearPanelsProps['state']['equipment']['customSlots']
  >[number]
) {
  return Boolean(
    slot.name?.trim() ||
    slot.description?.trim() ||
    (slot.features?.length ?? 0) > 0
  );
}

function isInventoryEntryEquipped(
  entry: CombatGearPanelsProps['state']['inventory']['items'][number]
) {
  return entry.isEquipped || entry.location === 'equipped';
}

function inventoryLocationLabel(
  entry: CombatGearPanelsProps['state']['inventory']['items'][number]
) {
  if (isInventoryEntryEquipped(entry)) return 'Equipped';
  const location = entry.location?.trim();
  if (!location || location === 'backpack') return 'Carried';
  return location.charAt(0).toUpperCase() + location.slice(1);
}

function formatInventoryMeta(
  entry: CombatGearPanelsProps['state']['inventory']['items'][number]
): string | undefined {
  const parts: string[] = [];
  if (entry.quantity > 1) parts.push(`×${entry.quantity}`);
  if (entry.item?.tier) parts.push(`T${entry.item.tier}`);
  if (entry.item?.rarity) parts.push(entry.item.rarity);
  return parts.join(' · ') || undefined;
}

/** Carried inventory — all items in the bag; badge shows equipped vs carried. */
export function CombatItemsPanel({
  state,
}: Pick<CombatGearPanelsProps, 'state' | 'handlers'>) {
  const entries = (state.inventory?.items ?? []).filter(
    entry => entry.quantity > 0 && entry.isActivated !== false
  );

  const { sortedItems: sortedEntries, getReorderProps } =
    useCombatPanelSortedItems(entries, entry => entry.id);

  if (sortedEntries.length === 0) {
    return (
      <CombatPanel className="combat-items-panel">
        <CombatEmpty
          icon={Backpack}
          title="No inventory items"
          hint="Add items in Equipment → Inventory. Set location to Equipped for worn gear."
        />
      </CombatPanel>
    );
  }

  return (
    <CombatPanel className="combat-items-panel">
      <CombatFlowList variant="grid" itemCount={sortedEntries.length}>
        {sortedEntries.map((entry, index) => (
          <CombatFlowRow
            key={entry.id}
            itemKey={entry.id}
            name={entry.item?.name ?? 'Item'}
            meta={[inventoryLocationLabel(entry), formatInventoryMeta(entry)]
              .filter(Boolean)
              .join(' · ')}
            description={firstFeatureLine(entry.item?.features)}
            tone={isInventoryEntryEquipped(entry) ? 'slot' : 'neutral'}
            {...getReorderProps(entry.id, index)}
          />
        ))}
      </CombatFlowList>
    </CombatPanel>
  );
}

/** Worn equipment — slot rows with combat stats and feature blurbs. */
export function CombatEquipmentPanel({
  state,
}: Pick<CombatGearPanelsProps, 'state' | 'handlers'>) {
  const { equipment } = state;
  const primary = getWeaponData(
    equipment.primaryWeaponMode,
    equipment.primaryWeapon,
    equipment.homebrewPrimaryWeapon
  );
  const secondary = getWeaponData(
    equipment.secondaryWeaponMode,
    equipment.secondaryWeapon,
    equipment.homebrewSecondaryWeapon
  );
  const armor = getArmorData(
    equipment.armorMode,
    equipment.armor,
    equipment.homebrewArmor
  );
  const wheelchair = getWheelchairData(
    equipment.useCombatWheelchair,
    equipment.wheelchairMode,
    equipment.combatWheelchair,
    equipment.homebrewWheelchair
  );

  const slots: SlotSpec[] = [];

  if (!primary.isEmpty && equipment.primaryWeaponActivated !== false) {
    slots.push({
      id: 'primary',
      label: 'Primary',
      name: primary.name,
      meta: formatWeaponMeta(primary),
      description: firstFeatureLine(primary.features, primary.description),
    });
  }

  if (!secondary.isEmpty && equipment.secondaryWeaponActivated !== false) {
    slots.push({
      id: 'secondary',
      label: 'Secondary',
      name: secondary.name,
      meta: formatWeaponMeta(secondary),
      description: firstFeatureLine(secondary.features, secondary.description),
    });
  }

  if (!armor.isEmpty && equipment.armorActivated !== false) {
    slots.push({
      id: 'armor',
      label: 'Armor',
      name: armor.name,
      meta: formatArmorMeta(armor),
      description: firstFeatureLine(armor.features, armor.description),
    });
  }

  if (
    equipment.useCombatWheelchair &&
    !wheelchair.isEmpty &&
    equipment.wheelchairActivated !== false
  ) {
    slots.push({
      id: 'wheelchair',
      label: 'Chair',
      name: wheelchair.name,
      meta: wheelchair.trait,
      description: firstFeatureLine(
        wheelchair.features,
        wheelchair.description
      ),
    });
  }

  for (const slot of equipment.customSlots ?? []) {
    if (slot.activated === false || !hasCustomSlotContent(slot)) continue;
    slots.push({
      id: `custom-${slot.id}`,
      label: slot.slotName || 'Custom',
      name: slot.name?.trim() || 'Unnamed',
      description: firstFeatureLine(slot.features, slot.description),
    });
  }

  const { sortedItems: activeSlots, getReorderProps } =
    useCombatPanelSortedItems(slots, slot => slot.id);

  if (activeSlots.length === 0) {
    return (
      <CombatPanel className="combat-equipment-panel">
        <CombatEmpty
          title="No equipment"
          hint="Slot gear in the Equipment tab."
        />
      </CombatPanel>
    );
  }

  return (
    <CombatPanel className="combat-equipment-panel">
      <CombatFlowList variant="grid" itemCount={activeSlots.length}>
        {activeSlots.map((slot, index) => (
          <CombatFlowRow
            key={slot.id}
            itemKey={slot.id}
            name={slot.name}
            meta={[slot.label, slot.meta].filter(Boolean).join(' · ')}
            description={slot.description}
            tone="slot"
            {...getReorderProps(slot.id, index)}
          />
        ))}
      </CombatFlowList>
    </CombatPanel>
  );
}

/** Mobile fight gear zone — loadout stacked above equipment. */
export function CombatGearBlock({
  state,
  handlers,
  playLoadout,
  tier: _tier,
  classDomains: _classDomains,
}: CombatGearPanelsProps) {
  return (
    <>
      <CombatPanelScope panelId="loadout">
        <CombatLoadoutPanel
          state={state}
          handlers={handlers}
          playLoadout={playLoadout}
        />
      </CombatPanelScope>
      <CombatPanelScope panelId="equipment">
        <CombatEquipmentPanel state={state} handlers={handlers} />
      </CombatPanelScope>
      <CombatPanelScope panelId="items">
        <CombatItemsPanel state={state} handlers={handlers} />
      </CombatPanelScope>
    </>
  );
}
