/**
 * Equipment Stats Aggregator
 *
 * Aggregates normalized equipment modifiers into a single stats object.
 * This module ONLY works with normalized data from normalize-equipment.ts,
 * which handles legacy fields, explicit statModifiers, and type detection.
 */

import {
  hasAnyModifiers,
  type NormalizedModifiers,
  normalizeEquipment,
} from './normalize-equipment';
import type { AggregatedEquipmentStats, CharacterTrait } from './types';

const INITIAL_TRAITS: Record<CharacterTrait, number> = {
  Agility: 0,
  Strength: 0,
  Finesse: 0,
  Instinct: 0,
  Presence: 0,
  Knowledge: 0,
};

export function createEmptyAggregatedStats(): AggregatedEquipmentStats {
  return {
    evasion: 0,
    proficiency: 0,
    armorScore: 0,
    majorThreshold: 0,
    severeThreshold: 0,
    attackRolls: 0,
    spellcastRolls: 0,
    traits: { ...INITIAL_TRAITS },
    parsedFeatures: [],
  };
}

function addModifiers(
  stats: AggregatedEquipmentStats,
  mods: NormalizedModifiers
): void {
  stats.evasion += mods.evasion;
  stats.proficiency += mods.proficiency;
  stats.armorScore += mods.armorScore;
  stats.majorThreshold += mods.majorThreshold;
  stats.severeThreshold += mods.severeThreshold;
  stats.attackRolls += mods.attackRolls;
  stats.spellcastRolls += mods.spellcastRolls;

  for (const trait of Object.keys(mods.traits) as CharacterTrait[]) {
    stats.traits[trait] += mods.traits[trait];
  }

  // Track source for display.
  if (hasAnyModifiers(mods)) {
    stats.parsedFeatures.push({
      featureName: mods.equipmentName ?? 'Equipment',
      description: `Source: ${mods.source}`,
      modifiers: [],
    });
  }
}

/**
 * Aggregate stat modifiers from all equipped items.
 * Both weapons are always aggregated regardless of burden; two-handed
 * warnings are handled at the UI level only (do not affect stats).
 */
export function aggregateEquipmentStats(
  armor?: unknown,
  primaryWeapon?: unknown,
  secondaryWeapon?: unknown,
  wheelchair?: unknown,
  customSlots?: unknown[]
): AggregatedEquipmentStats {
  const stats = createEmptyAggregatedStats();

  addModifiers(stats, normalizeEquipment(armor));
  addModifiers(stats, normalizeEquipment(primaryWeapon));
  addModifiers(stats, normalizeEquipment(secondaryWeapon));
  addModifiers(stats, normalizeEquipment(wheelchair));

  // Custom slots: feature descriptions are parsed for modifiers.
  if (customSlots) {
    for (const slot of customSlots) {
      addModifiers(stats, normalizeEquipment(slot));
    }
  }

  return stats;
}

function aggregateNormalizedModifiers(
  ...modifiers: NormalizedModifiers[]
): AggregatedEquipmentStats {
  const stats = createEmptyAggregatedStats();

  for (const mods of modifiers) {
    addModifiers(stats, mods);
  }

  return stats;
}

function formatModifier(label: string, value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${label}: ${sign}${value}`;
}

const STAT_LABELS: Array<{
  key: keyof AggregatedEquipmentStats;
  label: string;
}> = [
  { key: 'evasion', label: 'Evasion' },
  { key: 'proficiency', label: 'Proficiency' },
  { key: 'armorScore', label: 'Armor Score' },
  { key: 'majorThreshold', label: 'Major Threshold' },
  { key: 'severeThreshold', label: 'Severe Threshold' },
  { key: 'attackRolls', label: 'Attack Rolls' },
  { key: 'spellcastRolls', label: 'Spellcast Rolls' },
];

export function getEquipmentStatsSummary(
  stats: AggregatedEquipmentStats
): string[] {
  const lines: string[] = [];

  for (const { key, label } of STAT_LABELS) {
    const value = stats[key];
    if (typeof value === 'number' && value !== 0) {
      lines.push(formatModifier(label, value));
    }
  }

  for (const [trait, value] of Object.entries(stats.traits)) {
    if (value !== 0) {
      lines.push(formatModifier(trait, value));
    }
  }

  return lines;
}
