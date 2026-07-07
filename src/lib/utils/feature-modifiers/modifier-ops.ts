/**
 * Feature modifiers — pure modifier math: trait/feature aggregation,
 * combine/merge/scale, and scaled-modifier resolution from feature
 * metadata (proficiency / level / trait scaling).
 */
import type { FeatureStatModifiers } from '@/lib/schemas/core';

import {
  type AggregatedModifiers,
  type ModifierContext,
  type ModifierTraits,
  TRAITS,
} from './types';

function addTraitModifiers(
  target: ModifierTraits,
  traits?: Partial<ModifierTraits> | null
) {
  if (!traits) return;
  for (const trait of TRAITS) {
    const value = traits[trait];
    if (typeof value === 'number') {
      target[trait] += value;
    }
  }
}

export function addFeatureModifiers(
  target: AggregatedModifiers,
  modifiers?: FeatureStatModifiers
) {
  if (!modifiers) return;
  if (typeof modifiers.evasion === 'number')
    target.evasion += modifiers.evasion;
  if (typeof modifiers.proficiency === 'number')
    target.proficiency += modifiers.proficiency;
  if (typeof modifiers.armorScore === 'number')
    target.armorScore += modifiers.armorScore;
  if (typeof modifiers.majorThreshold === 'number')
    target.majorThreshold += modifiers.majorThreshold;
  if (typeof modifiers.severeThreshold === 'number')
    target.severeThreshold += modifiers.severeThreshold;
  if (typeof modifiers.attackRolls === 'number')
    target.attackRolls += modifiers.attackRolls;
  if (typeof modifiers.spellcastRolls === 'number')
    target.spellcastRolls += modifiers.spellcastRolls;
  if (modifiers.traits) addTraitModifiers(target.traits, modifiers.traits);
}

export function combineModifiers(
  base: AggregatedModifiers,
  extra: AggregatedModifiers
): AggregatedModifiers {
  return {
    evasion: base.evasion + extra.evasion,
    proficiency: base.proficiency + extra.proficiency,
    armorScore: base.armorScore + extra.armorScore,
    majorThreshold: base.majorThreshold + extra.majorThreshold,
    severeThreshold: base.severeThreshold + extra.severeThreshold,
    attackRolls: base.attackRolls + extra.attackRolls,
    spellcastRolls: base.spellcastRolls + extra.spellcastRolls,
    traits: {
      Agility: base.traits.Agility + extra.traits.Agility,
      Strength: base.traits.Strength + extra.traits.Strength,
      Finesse: base.traits.Finesse + extra.traits.Finesse,
      Instinct: base.traits.Instinct + extra.traits.Instinct,
      Presence: base.traits.Presence + extra.traits.Presence,
      Knowledge: base.traits.Knowledge + extra.traits.Knowledge,
    },
  };
}

type ScaledModifiersMetadata = {
  per: 'proficiency' | 'level' | 'trait';
  modifiers: FeatureStatModifiers;
  trait?: keyof ModifierTraits;
  factor?: number;
  round?: 'floor' | 'ceil' | 'round';
};

export function resolveModifiers(
  feature: unknown,
  context: ModifierContext
): FeatureStatModifiers | undefined {
  const base = (feature as { modifiers?: FeatureStatModifiers })?.modifiers;
  const scaled = resolveScaledModifiers(feature, context);
  return mergeFeatureModifiers(base, scaled);
}

function resolveScaledModifiers(
  feature: unknown,
  context: ModifierContext
): FeatureStatModifiers | undefined {
  const metadata = (feature as { metadata?: Record<string, unknown> })
    ?.metadata;
  const scaled = metadata?.scaledModifiers as
    | ScaledModifiersMetadata
    | undefined;
  if (!scaled || typeof scaled !== 'object') return undefined;
  if (!scaled.modifiers) return undefined;

  const multiplier = resolveScaledMultiplier(scaled, context);
  if (multiplier === 0) return undefined;
  return scaleFeatureModifiers(scaled.modifiers, multiplier);
}

function resolveScaledMultiplier(
  scaled: ScaledModifiersMetadata,
  context: ModifierContext
) {
  if (scaled.per === 'proficiency') {
    return Math.max(0, Math.floor(context.proficiency ?? 0));
  }
  if (scaled.per === 'level') {
    return Math.max(0, Math.floor(context.level ?? 0));
  }
  const trait = scaled.trait;
  if (!trait) return 0;
  const traitScore = context.traitScores?.[trait];
  if (typeof traitScore !== 'number') return 0;
  const factor = typeof scaled.factor === 'number' ? scaled.factor : 1;
  const scaledValue = traitScore * factor;
  const round = scaled.round ?? 'floor';
  if (round === 'ceil') return Math.max(0, Math.ceil(scaledValue));
  if (round === 'round') return Math.max(0, Math.round(scaledValue));
  return Math.max(0, Math.floor(scaledValue));
}

function mergeFeatureModifiers(
  base?: FeatureStatModifiers,
  extra?: FeatureStatModifiers
): FeatureStatModifiers | undefined {
  if (!base && !extra) return undefined;
  if (!base) return extra;
  if (!extra) return base;
  return {
    evasion: sumOptional(base.evasion, extra.evasion),
    proficiency: sumOptional(base.proficiency, extra.proficiency),
    armorScore: sumOptional(base.armorScore, extra.armorScore),
    majorThreshold: sumOptional(base.majorThreshold, extra.majorThreshold),
    severeThreshold: sumOptional(base.severeThreshold, extra.severeThreshold),
    attackRolls: sumOptional(base.attackRolls, extra.attackRolls),
    spellcastRolls: sumOptional(base.spellcastRolls, extra.spellcastRolls),
    traits: mergeTraitModifiers(base.traits, extra.traits),
  };
}

function mergeTraitModifiers(
  base?: FeatureStatModifiers['traits'],
  extra?: FeatureStatModifiers['traits']
): FeatureStatModifiers['traits'] | undefined {
  if (!base && !extra) return undefined;
  return {
    Agility: sumOptional(base?.Agility, extra?.Agility),
    Strength: sumOptional(base?.Strength, extra?.Strength),
    Finesse: sumOptional(base?.Finesse, extra?.Finesse),
    Instinct: sumOptional(base?.Instinct, extra?.Instinct),
    Presence: sumOptional(base?.Presence, extra?.Presence),
    Knowledge: sumOptional(base?.Knowledge, extra?.Knowledge),
  };
}

function sumOptional(a?: number, b?: number) {
  if (typeof a !== 'number' && typeof b !== 'number') return undefined;
  return (a ?? 0) + (b ?? 0);
}

function scaleFeatureModifiers(
  modifiers: FeatureStatModifiers,
  multiplier: number
): FeatureStatModifiers {
  const traits = modifiers.traits
    ? {
        Agility:
          typeof modifiers.traits.Agility === 'number'
            ? modifiers.traits.Agility * multiplier
            : undefined,
        Strength:
          typeof modifiers.traits.Strength === 'number'
            ? modifiers.traits.Strength * multiplier
            : undefined,
        Finesse:
          typeof modifiers.traits.Finesse === 'number'
            ? modifiers.traits.Finesse * multiplier
            : undefined,
        Instinct:
          typeof modifiers.traits.Instinct === 'number'
            ? modifiers.traits.Instinct * multiplier
            : undefined,
        Presence:
          typeof modifiers.traits.Presence === 'number'
            ? modifiers.traits.Presence * multiplier
            : undefined,
        Knowledge:
          typeof modifiers.traits.Knowledge === 'number'
            ? modifiers.traits.Knowledge * multiplier
            : undefined,
      }
    : undefined;

  return {
    evasion:
      typeof modifiers.evasion === 'number'
        ? modifiers.evasion * multiplier
        : undefined,
    proficiency:
      typeof modifiers.proficiency === 'number'
        ? modifiers.proficiency * multiplier
        : undefined,
    armorScore:
      typeof modifiers.armorScore === 'number'
        ? modifiers.armorScore * multiplier
        : undefined,
    majorThreshold:
      typeof modifiers.majorThreshold === 'number'
        ? modifiers.majorThreshold * multiplier
        : undefined,
    severeThreshold:
      typeof modifiers.severeThreshold === 'number'
        ? modifiers.severeThreshold * multiplier
        : undefined,
    attackRolls:
      typeof modifiers.attackRolls === 'number'
        ? modifiers.attackRolls * multiplier
        : undefined,
    spellcastRolls:
      typeof modifiers.spellcastRolls === 'number'
        ? modifiers.spellcastRolls * multiplier
        : undefined,
    traits,
  };
}
