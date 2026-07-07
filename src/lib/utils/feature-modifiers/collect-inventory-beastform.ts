/**
 * Feature modifiers — inventory item + beastform source collectors.
 *
 * Inventory: emits item-level stat modifiers, trait bonuses, and each
 * feature's resolved modifiers for equipped, activated items. Beastform:
 * emits the active form's trait/evasion deltas.
 */
import { buildBeastformModifiers } from '@/lib/character-stats-engine/adapters';
import { getBeastformById } from '@/lib/data/beastforms';
import type { BeastformState } from '@/lib/schemas/beastform';
import type { InventoryState } from '@/lib/schemas/equipment';

import { resolveModifiers } from './modifier-ops';
import {
  type ModifierContext,
  type ModifierTraits,
  type PushSource,
  TRAITS,
} from './types';

export function collectInventorySources(
  inventory: InventoryState | null | undefined,
  context: ModifierContext,
  pushSource: PushSource
) {
  if (!inventory) return;
  for (const entry of inventory.items ?? []) {
    if (!entry.isEquipped) continue;
    // Skip deactivated items
    if (entry.isActivated === false) continue;
    const itemName = entry.item?.name ?? 'Equipped Item';
    pushInventoryTraitBonus(entry, itemName, pushSource);
    pushSource({
      type: 'inventory-item',
      sourceName: itemName,
      modifiers: entry.item?.statModifiers,
    });
    pushInventoryFeatureSources(entry, itemName, context, pushSource);
  }
}

function pushInventoryTraitBonus(
  entry: InventoryState['items'][number],
  itemName: string,
  pushSource: PushSource
) {
  const traitBonus = (
    entry.item as { traitBonus?: { trait?: string; bonus?: number } }
  )?.traitBonus;
  if (
    !traitBonus?.trait ||
    typeof traitBonus.bonus !== 'number' ||
    !(TRAITS as string[]).includes(traitBonus.trait)
  ) {
    return;
  }
  pushSource({
    type: 'inventory-item',
    sourceName: itemName,
    detail: `Trait Bonus: ${traitBonus.trait}`,
    modifiers: {
      traits: { [traitBonus.trait]: traitBonus.bonus },
    },
  });
}

function pushInventoryFeatureSources(
  entry: InventoryState['items'][number],
  itemName: string,
  context: ModifierContext,
  pushSource: PushSource
) {
  for (const feature of entry.item?.features ?? []) {
    pushSource({
      type: 'inventory-feature',
      sourceName: itemName,
      detail: feature.name,
      modifiers: resolveModifiers(feature, context),
    });
  }
}

export function collectBeastformSources(
  beastform: BeastformState | null | undefined,
  pushSource: PushSource
) {
  if (!beastform?.active || !beastform.formId) return;

  const form = getBeastformById(beastform.formId);
  if (!form) return;

  const mods = buildBeastformModifiers(beastform);
  let hasTraits = false;
  const traitMods: Partial<ModifierTraits> = {};
  for (const trait of TRAITS) {
    if (mods.traits[trait] !== 0) {
      traitMods[trait] = mods.traits[trait];
      hasTraits = true;
    }
  }
  const hasEvasion = mods.evasion !== 0;

  if (!hasTraits && !hasEvasion) return;

  const detail =
    beastform.activationMethod === 'evolution' && beastform.evolutionBonusTrait
      ? `Wild Form (Evolution)`
      : beastform.activationMethod === 'stress'
        ? `Wild Touch / Wild Form`
        : undefined;

  pushSource({
    type: 'beastform',
    sourceName: form.name,
    detail,
    modifiers: {
      ...(hasEvasion ? { evasion: mods.evasion } : {}),
      ...(hasTraits ? { traits: traitMods } : {}),
    },
  });
}
