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
    (sourceType, sourceName, detail) => {
      if (
        sourceType === 'equipment-item' ||
        sourceType === 'equipment-feature'
      ) {
        const slotLabel = (detail ?? sourceName).split('::')[0].toLowerCase();
        if (slotLabel === 'armor') {
          handlers.setEquipment({
            ...state.equipment,
            armorActivated: state.equipment.armorActivated === false,
          });
        } else if (slotLabel === 'primary weapon') {
          handlers.setEquipment({
            ...state.equipment,
            primaryWeaponActivated:
              state.equipment.primaryWeaponActivated === false,
          });
        } else if (slotLabel === 'secondary weapon') {
          handlers.setEquipment({
            ...state.equipment,
            secondaryWeaponActivated:
              state.equipment.secondaryWeaponActivated === false,
          });
        } else if (slotLabel === 'combat wheelchair') {
          handlers.setEquipment({
            ...state.equipment,
            wheelchairActivated: state.equipment.wheelchairActivated === false,
          });
        } else {
          handlers.setEquipment({
            ...state.equipment,
            customSlots: (state.equipment.customSlots ?? []).map(slot =>
              (slot.name || 'Custom Equipment').toLowerCase() === slotLabel
                ? { ...slot, activated: slot.activated === false }
                : slot
            ),
          });
        }
        return;
      }

      if (!detail) return;

      const toggleInArray = (arr: string[] | undefined): string[] => {
        const set = new Set(arr ?? []);
        if (set.has(detail)) {
          set.delete(detail);
        } else {
          set.add(detail);
        }
        return [...set];
      };

      if (sourceType === 'class-feature' || sourceType === 'subclass-feature') {
        if (!state.classSelection) return;
        handlers.setClassSelection({
          ...state.classSelection,
          disabledFeatures: toggleInArray(
            state.classSelection.disabledFeatures
          ),
        });
      } else if (sourceType === 'ancestry-feature') {
        if (!state.ancestry) return;
        handlers.setAncestry({
          ...state.ancestry,
          disabledFeatures: toggleInArray(state.ancestry.disabledFeatures),
        });
      } else if (sourceType === 'community-feature') {
        if (!state.community) return;
        handlers.setCommunity({
          ...state.community,
          disabledFeatures: toggleInArray(state.community.disabledFeatures),
        });
      }
    },
    [
      state.classSelection,
      state.ancestry,
      state.community,
      state.equipment,
      handlers,
    ]
  );

  return (
    <BonusSummaryDisplay
      breakdown={bonusBreakdown}
      extraSources={[...equipmentSources, ...experienceBonusSources]}
      onToggleSource={handleToggleSource}
    />
  );
}
