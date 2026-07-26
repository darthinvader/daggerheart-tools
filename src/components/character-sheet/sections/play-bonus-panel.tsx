import { useCallback, useMemo } from 'react';

import {
  BonusSummaryDisplay,
  type ToggleBonusSourceCallback,
} from '@/components/bonus-summary/bonus-summary-display';
import type { TabProps } from '@/components/character-sheet/types';
import type { EquipmentState } from '@/components/equipment';
import type { ExperiencesState } from '@/components/experiences';
import type { InventoryState } from '@/components/inventory';
import {
  hasAnyModifiers,
  normalizeEquipment,
} from '@/lib/equipment-feature-parser/normalize-equipment';
import type { FeatureStatModifiers } from '@/lib/schemas/core';
import {
  aggregateBonusBreakdown,
  type BonusSourceEntry,
} from '@/lib/utils/feature-modifiers';

import { getTraitScores, hasEquippedArmor } from './play-utils';

function getActiveEquipment(equipment: EquipmentState) {
  return {
    armor:
      equipment.armorMode === 'homebrew'
        ? equipment.homebrewArmor
        : equipment.armor,
    primaryWeapon:
      equipment.primaryWeaponMode === 'homebrew'
        ? equipment.homebrewPrimaryWeapon
        : equipment.primaryWeapon,
    secondaryWeapon:
      equipment.secondaryWeaponMode === 'homebrew'
        ? equipment.homebrewSecondaryWeapon
        : equipment.secondaryWeapon,
    wheelchair: equipment.useCombatWheelchair
      ? equipment.wheelchairMode === 'homebrew'
        ? equipment.homebrewWheelchair
        : equipment.combatWheelchair
      : null,
  };
}

function collectEquipmentSources(
  equipment: EquipmentState
): BonusSourceEntry[] {
  const sources: BonusSourceEntry[] = [];
  const active = getActiveEquipment(equipment);

  const pushStatModifiers = (
    sourceName: string,
    modifiers?: FeatureStatModifiers,
    disabled?: boolean,
    slotLabel?: string
  ) => {
    if (!modifiers) return;
    sources.push({
      type: 'equipment-item',
      sourceName,
      detail: slotLabel,
      modifiers,
      disabled,
    });
  };

  const pushFeatureModifiers = (
    sourceName: string,
    featureName: string,
    modifiers?: FeatureStatModifiers,
    disabled?: boolean,
    slotLabel?: string
  ) => {
    if (!modifiers) return;
    sources.push({
      type: 'equipment-feature',
      sourceName,
      detail: `${slotLabel ?? sourceName}::${featureName}`,
      modifiers,
      disabled,
    });
  };

  const collectFromEquipment = (
    item: unknown,
    fallbackLabel: string,
    disabled?: boolean
  ) => {
    if (!item || typeof item !== 'object') return;
    const record = item as {
      name?: string;
      statModifiers?: FeatureStatModifiers;
      features?: Array<{ name: string; modifiers?: FeatureStatModifiers }>;
    };
    const name = record.name ?? fallbackLabel;
    const hasExplicitStatModifiers = Boolean(record.statModifiers);
    const hasExplicitFeatureModifiers = (record.features ?? []).some(feature =>
      Boolean(feature.modifiers)
    );

    if (hasExplicitStatModifiers || hasExplicitFeatureModifiers) {
      pushStatModifiers(name, record.statModifiers, disabled, fallbackLabel);
      for (const feature of record.features ?? []) {
        pushFeatureModifiers(
          name,
          feature.name,
          feature.modifiers,
          disabled,
          fallbackLabel
        );
      }
      return;
    }

    const normalized = normalizeEquipment(record);
    if (!hasAnyModifiers(normalized)) return;
    pushStatModifiers(
      name,
      {
        evasion: normalized.evasion,
        proficiency: normalized.proficiency,
        armorScore: normalized.armorScore,
        majorThreshold: normalized.majorThreshold,
        severeThreshold: normalized.severeThreshold,
        attackRolls: normalized.attackRolls,
        spellcastRolls: normalized.spellcastRolls,
        traits: normalized.traits,
      },
      disabled,
      fallbackLabel
    );
  };

  collectFromEquipment(
    active.armor,
    'Armor',
    equipment.armorActivated === false
  );
  collectFromEquipment(
    active.primaryWeapon,
    'Primary Weapon',
    equipment.primaryWeaponActivated === false
  );
  collectFromEquipment(
    active.secondaryWeapon,
    'Secondary Weapon',
    equipment.secondaryWeaponActivated === false
  );
  collectFromEquipment(
    active.wheelchair,
    'Combat Wheelchair',
    equipment.wheelchairActivated === false
  );

  for (const slot of equipment.customSlots ?? []) {
    collectFromEquipment(
      slot,
      slot.name || 'Custom Equipment',
      slot.activated === false
    );
  }

  return sources;
}

function getExperienceBonus(entry: InventoryState['items'][number]) {
  if (!entry.item || typeof entry.item !== 'object') return undefined;
  return 'experienceBonus' in entry.item
    ? (
        entry.item as {
          experienceBonus?: { experience?: string; bonus: number };
        }
      ).experienceBonus
    : undefined;
}

function resolveExperienceTarget(
  entry: InventoryState['items'][number],
  experienceNames: string[],
  rawExperience: string
) {
  let target = rawExperience;
  const selectedExperience =
    (entry.item as { metadata?: Record<string, unknown> })?.metadata
      ?.selectedExperience ??
    (entry as { metadata?: Record<string, unknown> })?.metadata
      ?.selectedExperience;

  if (/any experience/i.test(rawExperience)) {
    if (typeof selectedExperience === 'string') {
      target = selectedExperience;
    } else {
      target = experienceNames[0] ?? '';
    }
  }

  const exactMatch = experienceNames.find(name => name === target);
  const normalizedMatch =
    exactMatch ??
    experienceNames.find(name => name.toLowerCase() === target.toLowerCase());

  return normalizedMatch ?? target;
}

function getExperienceBonusSources(
  inventory: InventoryState,
  experiences: ExperiencesState
): BonusSourceEntry[] {
  const sources: BonusSourceEntry[] = [];
  const experienceNames = (experiences?.items ?? [])
    .map(item => item.name)
    .filter(Boolean);

  for (const entry of inventory?.items ?? []) {
    if (!entry.isEquipped) continue;
    const bonus = getExperienceBonus(entry);
    if (!bonus) continue;
    const rawExperience = bonus.experience?.trim();
    if (!rawExperience) continue;
    const target = resolveExperienceTarget(
      entry,
      experienceNames,
      rawExperience
    );
    if (!target) continue;
    sources.push({
      type: 'experience-bonus',
      sourceName: entry.item?.name ?? 'Experience Bonus',
      detail: target,
      modifiers: {},
      experienceBonus: {
        experience: target,
        bonus: bonus.bonus,
      },
    });
  }

  return sources;
}

const EQUIPMENT_ACTIVATED_KEYS = {
  armor: 'armorActivated',
  'primary weapon': 'primaryWeaponActivated',
  'secondary weapon': 'secondaryWeaponActivated',
  'combat wheelchair': 'wheelchairActivated',
} as const;

function toggleEquipmentSource(
  state: TabProps['state'],
  handlers: TabProps['handlers'],
  sourceName: string,
  detail: string | undefined
) {
  const slotLabel = (detail ?? sourceName).split('::')[0].toLowerCase();
  const activatedKey =
    EQUIPMENT_ACTIVATED_KEYS[
      slotLabel as keyof typeof EQUIPMENT_ACTIVATED_KEYS
    ];

  if (activatedKey) {
    handlers.setEquipment({
      ...state.equipment,
      [activatedKey]: state.equipment[activatedKey] === false,
    });
    return;
  }

  handlers.setEquipment({
    ...state.equipment,
    customSlots: (state.equipment.customSlots ?? []).map(slot =>
      (slot.name || 'Custom Equipment').toLowerCase() === slotLabel
        ? { ...slot, activated: slot.activated === false }
        : slot
    ),
  });
}

function toggleInArray(arr: string[] | undefined, detail: string): string[] {
  const set = new Set(arr ?? []);
  if (set.has(detail)) {
    set.delete(detail);
  } else {
    set.add(detail);
  }
  return [...set];
}

function toggleDisabledFeature<
  Selection extends { disabledFeatures?: string[] },
>(
  selection: Selection | null | undefined,
  setSelection: (v: Selection) => void,
  detail: string
) {
  if (!selection) return;
  setSelection({
    ...selection,
    disabledFeatures: toggleInArray(selection.disabledFeatures, detail),
  });
}

function applyToggleSource(
  state: TabProps['state'],
  handlers: TabProps['handlers'],
  sourceType: string,
  sourceName: string,
  detail: string | undefined
) {
  if (sourceType === 'equipment-item' || sourceType === 'equipment-feature') {
    toggleEquipmentSource(state, handlers, sourceName, detail);
    return;
  }

  if (!detail) return;

  if (sourceType === 'class-feature' || sourceType === 'subclass-feature') {
    toggleDisabledFeature(
      state.classSelection,
      handlers.setClassSelection,
      detail
    );
  } else if (sourceType === 'ancestry-feature') {
    toggleDisabledFeature(state.ancestry, handlers.setAncestry, detail);
  } else if (sourceType === 'community-feature') {
    toggleDisabledFeature(state.community, handlers.setCommunity, detail);
  }
}

/** Active bonus sources — toggle equipment and features at the table. */
export function PlayBonusPanel({ state, handlers }: TabProps) {
  const bonusBreakdown = useMemo(
    () =>
      aggregateBonusBreakdown({
        classSelection: state.classSelection,
        ancestry: state.ancestry,
        community: state.community,
        loadout: state.loadout,
        inventory: state.inventory,
        beastform: state.beastform,
        isWearingArmor: hasEquippedArmor(state.equipment),
        proficiency: state.coreScores.proficiency,
        level: state.progression.currentLevel,
        traitScores: getTraitScores(state.traits),
      }),
    [
      state.classSelection,
      state.ancestry,
      state.community,
      state.loadout,
      state.inventory,
      state.beastform,
      state.equipment,
      state.coreScores.proficiency,
      state.progression.currentLevel,
      state.traits,
    ]
  );

  const equipmentSources = useMemo(
    () => collectEquipmentSources(state.equipment),
    [state.equipment]
  );

  const experienceBonusSources = useMemo(
    () => getExperienceBonusSources(state.inventory, state.experiences),
    [state.inventory, state.experiences]
  );

  const handleToggleSource: ToggleBonusSourceCallback = useCallback(
    (sourceType, sourceName, detail) =>
      applyToggleSource(state, handlers, sourceType, sourceName, detail),
    [state, handlers]
  );

  return (
    <BonusSummaryDisplay
      breakdown={bonusBreakdown}
      extraSources={[...equipmentSources, ...experienceBonusSources]}
      onToggleSource={handleToggleSource}
    />
  );
}
