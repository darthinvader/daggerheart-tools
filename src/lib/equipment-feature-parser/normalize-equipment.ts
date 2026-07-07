/**
 * Equipment Normalizer
 *
 * Converts raw equipment data into a unified modifier format.
 * SINGLE source of truth for how equipment modifiers are extracted.
 *
 * Rules:
 * 1. Armor: Uses legacy fields (evasionModifier, agilityModifier), NOT feature text
 * 2. Weapons: Uses explicit statModifiers if present, otherwise parses feature text
 * 3. Wheelchair: Same as weapons
 * 4. Any equipment with statModifiers: Uses those, skips feature parsing
 */

import { parseFeatureDescription } from './parse-feature';
import type { CharacterTrait, EquipmentFeature } from './types';

export interface NormalizedModifiers {
  evasion: number;
  proficiency: number;
  armorScore: number;
  majorThreshold: number;
  severeThreshold: number;
  attackRolls: number;
  spellcastRolls: number;
  traits: Record<CharacterTrait, number>;
  source: 'legacy-armor' | 'explicit' | 'parsed' | 'none';
  equipmentName?: string;
}

function createEmptyModifiers(
  source: NormalizedModifiers['source'] = 'none'
): NormalizedModifiers {
  return {
    evasion: 0,
    proficiency: 0,
    armorScore: 0,
    majorThreshold: 0,
    severeThreshold: 0,
    attackRolls: 0,
    spellcastRolls: 0,
    traits: {
      Agility: 0,
      Strength: 0,
      Finesse: 0,
      Instinct: 0,
      Presence: 0,
      Knowledge: 0,
    },
    source,
  };
}

interface TraitModifiers {
  Agility?: number;
  Strength?: number;
  Finesse?: number;
  Instinct?: number;
  Presence?: number;
  Knowledge?: number;
}

interface ExplicitStatModifiers {
  evasion?: number;
  proficiency?: number;
  armorScore?: number;
  majorThreshold?: number;
  severeThreshold?: number;
  attackRolls?: number;
  spellcastRolls?: number;
  traits?: TraitModifiers;
}

interface ArmorLike {
  name?: string;
  evasionModifier?: number;
  agilityModifier?: number;
  features?: EquipmentFeature[];
  statModifiers?: ExplicitStatModifiers;
}

interface WeaponLike {
  name?: string;
  features?: EquipmentFeature[];
  statModifiers?: ExplicitStatModifiers;
}

function hasLegacyArmorFields(equipment: unknown): equipment is ArmorLike {
  if (!equipment || typeof equipment !== 'object') return false;
  const e = equipment as Record<string, unknown>;
  return 'evasionModifier' in e || 'agilityModifier' in e;
}

function hasExplicitModifiers(
  equipment: unknown
): equipment is { statModifiers: ExplicitStatModifiers } {
  if (!equipment || typeof equipment !== 'object') return false;
  const e = equipment as Record<string, unknown>;
  return (
    'statModifiers' in e &&
    e.statModifiers !== undefined &&
    e.statModifiers !== null
  );
}

/**
 * IMPORTANT: Armor base stats (evasionModifier, agilityModifier) are NOT
 * "feature modifiers" - they are base armor stats already applied separately
 * via getArmorStats(). Including them here would cause double-counting.
 * Returns EMPTY modifiers for standard armor; homebrew armor with explicit
 * statModifiers is handled by normalizeFromExplicit().
 */
function normalizeFromLegacyArmor(armor: ArmorLike): NormalizedModifiers {
  const mods = createEmptyModifiers('legacy-armor');
  mods.equipmentName = armor.name;
  return mods;
}

function normalizeFromExplicit(equipment: {
  name?: string;
  statModifiers: ExplicitStatModifiers;
}): NormalizedModifiers {
  const mods = createEmptyModifiers('explicit');
  const sm = equipment.statModifiers;
  mods.equipmentName = equipment.name;

  mods.evasion = sm.evasion ?? 0;
  mods.proficiency = sm.proficiency ?? 0;
  mods.armorScore = sm.armorScore ?? 0;
  mods.majorThreshold = sm.majorThreshold ?? 0;
  mods.severeThreshold = sm.severeThreshold ?? 0;
  mods.attackRolls = sm.attackRolls ?? 0;
  mods.spellcastRolls = sm.spellcastRolls ?? 0;

  if (sm.traits) {
    mods.traits.Agility = sm.traits.Agility ?? 0;
    mods.traits.Strength = sm.traits.Strength ?? 0;
    mods.traits.Finesse = sm.traits.Finesse ?? 0;
    mods.traits.Instinct = sm.traits.Instinct ?? 0;
    mods.traits.Presence = sm.traits.Presence ?? 0;
    mods.traits.Knowledge = sm.traits.Knowledge ?? 0;
  }

  return mods;
}

const SIMPLE_STAT_KEYS = new Set([
  'evasion',
  'proficiency',
  'armorScore',
  'majorThreshold',
  'severeThreshold',
  'attackRolls',
  'spellcastRolls',
]);

function applyModifier(
  mods: NormalizedModifiers,
  stat: string,
  value: number
): void {
  if (SIMPLE_STAT_KEYS.has(stat)) {
    const key = stat as keyof Pick<
      NormalizedModifiers,
      | 'evasion'
      | 'proficiency'
      | 'armorScore'
      | 'majorThreshold'
      | 'severeThreshold'
      | 'attackRolls'
      | 'spellcastRolls'
    >;
    mods[key] += value;
    return;
  }

  if (stat in mods.traits) {
    mods.traits[stat as CharacterTrait] += value;
  }
}

function applyFeatureModifiers(
  mods: NormalizedModifiers,
  modifiers: EquipmentFeature['modifiers']
): boolean {
  if (!modifiers) return false;

  let applied = false;

  const applySimple = (
    key: keyof Omit<NormalizedModifiers, 'traits' | 'source' | 'equipmentName'>,
    value: number | undefined
  ) => {
    if (typeof value !== 'number' || value === 0) return;
    mods[key] += value;
    applied = true;
  };

  applySimple('evasion', modifiers.evasion);
  applySimple('proficiency', modifiers.proficiency);
  applySimple('armorScore', modifiers.armorScore);
  applySimple('majorThreshold', modifiers.majorThreshold);
  applySimple('severeThreshold', modifiers.severeThreshold);
  applySimple('attackRolls', modifiers.attackRolls);
  applySimple('spellcastRolls', modifiers.spellcastRolls);

  if (modifiers.traits) {
    for (const trait of Object.keys(modifiers.traits) as CharacterTrait[]) {
      const value = modifiers.traits[trait];
      if (typeof value !== 'number' || value === 0) continue;
      mods.traits[trait] += value;
      applied = true;
    }
  }

  return applied;
}

function normalizeFromFeatures(equipment: WeaponLike): NormalizedModifiers {
  const mods = createEmptyModifiers('parsed');
  mods.equipmentName = equipment.name;

  if (!equipment.features || equipment.features.length === 0) {
    mods.source = 'none';
    return mods;
  }

  let usedExplicit = false;
  let usedParsed = false;

  for (const feature of equipment.features) {
    if (applyFeatureModifiers(mods, feature.modifiers)) {
      usedExplicit = true;
      continue;
    }

    const modifiers = parseFeatureDescription(feature.description);
    if (modifiers.length > 0) {
      usedParsed = true;
      for (const modifier of modifiers) {
        applyModifier(mods, modifier.stat, modifier.value);
      }
    }
  }

  if (usedExplicit) {
    mods.source = 'explicit';
  } else if (usedParsed) {
    mods.source = 'parsed';
  } else {
    mods.source = 'none';
  }

  return mods;
}

/**
 * Priority:
 * 1. Explicit statModifiers → use those
 * 2. Legacy armor fields → use those (skip feature parsing)
 * 3. Otherwise → parse features
 */
export function normalizeEquipment(equipment: unknown): NormalizedModifiers {
  if (!equipment) {
    return createEmptyModifiers('none');
  }

  if (hasExplicitModifiers(equipment)) {
    return normalizeFromExplicit(
      equipment as { name?: string; statModifiers: ExplicitStatModifiers }
    );
  }

  if (hasLegacyArmorFields(equipment)) {
    return normalizeFromLegacyArmor(equipment);
  }

  return normalizeFromFeatures(equipment as WeaponLike);
}

export function hasAnyModifiers(mods: NormalizedModifiers): boolean {
  if (mods.evasion !== 0) return true;
  if (mods.proficiency !== 0) return true;
  if (mods.armorScore !== 0) return true;
  if (mods.majorThreshold !== 0) return true;
  if (mods.severeThreshold !== 0) return true;
  if (mods.attackRolls !== 0) return true;
  if (mods.spellcastRolls !== 0) return true;

  for (const value of Object.values(mods.traits)) {
    if (value !== 0) return true;
  }

  return false;
}
