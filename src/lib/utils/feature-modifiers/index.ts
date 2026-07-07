/**
 * Feature modifiers (shell + aggregation entry points).
 *
 * Public API: `aggregateBonusModifiers`, `aggregateBonusBreakdown`,
 * `combineModifiers`, and the `Bonus*`/`Modifier*` types. Collectors and
 * pure modifier math live in the `feature-modifiers/*` siblings.
 */
import type { BeastformState } from '@/lib/schemas/beastform';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type { InventoryState } from '@/lib/schemas/equipment';
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';
import type { LoadoutSelection } from '@/lib/schemas/loadout';

import { collectAncestrySources } from './collect-ancestry-community';
import { collectCommunitySources } from './collect-ancestry-community';
import { collectClassSources } from './collect-class';
import { collectSubclassSources } from './collect-class';
import { collectBeastformSources } from './collect-inventory-beastform';
import { collectInventorySources } from './collect-inventory-beastform';
import { collectLoadoutSources } from './collect-loadout';
import { addFeatureModifiers } from './modifier-ops';
import {
  type AggregatedModifiers,
  type BonusBreakdown,
  type BonusSourceEntry,
  EMPTY_MODIFIERS,
  type ModifierContext,
  type ModifierTraits,
  type PushSource,
} from './types';

export type {
  AggregatedModifiers,
  BonusBreakdown,
  BonusSourceEntry,
} from './types';
export { combineModifiers } from './modifier-ops';

type AggregateParams = {
  classSelection: ClassSelection | null | undefined;
  ancestry: AncestrySelection | null | undefined;
  community: CommunitySelection | null | undefined;
  loadout: LoadoutSelection | null | undefined;
  inventory: InventoryState | null | undefined;
  beastform?: BeastformState | null;
  isWearingArmor?: boolean;
  proficiency?: number;
  level?: number;
  traitScores?: Partial<ModifierTraits>;
};

export function aggregateBonusModifiers(
  params: AggregateParams
): AggregatedModifiers {
  return aggregateBonusBreakdown(params).total;
}

export function aggregateBonusBreakdown(
  params: AggregateParams
): BonusBreakdown {
  const totals: AggregatedModifiers = {
    ...EMPTY_MODIFIERS,
    traits: { ...EMPTY_MODIFIERS.traits },
  };

  const sources: BonusSourceEntry[] = [];

  const pushSource: PushSource = entry => {
    if (!entry.modifiers) return;
    sources.push({
      type: entry.type,
      sourceName: entry.sourceName,
      detail: entry.detail,
      modifiers: entry.modifiers,
      disabled: entry.disabled,
    });
    if (!entry.disabled) {
      addFeatureModifiers(totals, entry.modifiers);
    }
  };

  const modifierContext: ModifierContext = {
    proficiency: params.proficiency,
    level: params.level,
    traitScores: params.traitScores,
  };

  collectClassSources(params, modifierContext, pushSource);
  collectSubclassSources(params, modifierContext, pushSource);
  collectAncestrySources(params.ancestry, modifierContext, pushSource);
  collectCommunitySources(params.community, modifierContext, pushSource);
  collectLoadoutSources(
    params.loadout,
    params.isWearingArmor,
    modifierContext,
    pushSource
  );
  collectInventorySources(params.inventory, modifierContext, pushSource);
  collectBeastformSources(params.beastform, pushSource);

  return { total: totals, sources };
}
