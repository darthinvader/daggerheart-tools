import { REFERENCE_GLOSSARY } from './reference-glossary';

const TIER_HINT_TEMPLATES: Record<string, string> = {
  '1': 'starting gear and early adversaries; suited to new characters',
  '2': 'mid-campaign power; for experienced parties',
  '3': 'high-level threats and elite equipment',
  '4': 'endgame-caliber challenges and legendary gear',
};

export const TIER_VALUE_HINTS: Record<string, string> = Object.fromEntries(
  Object.entries(TIER_HINT_TEMPLATES).map(([tier, desc]) => [
    tier,
    `Tier ${tier} — ${desc}.`,
  ])
);

export const CARD_LEVEL_HINTS: Record<number, string> = Object.fromEntries(
  Array.from({ length: 10 }, (_, i) => {
    const level = i + 1;
    const suffix =
      level === 1
        ? 'available from character creation onward'
        : level === 10
          ? 'capstone domain card at max level'
          : `taken when you reach level ${level}`;
    return [level, `Level ${level} card — ${suffix}.`];
  })
);

export function getTierValueHint(tier: string): string {
  return (
    TIER_VALUE_HINTS[tier] ??
    `Tier ${tier} — content balanced for that power band.`
  );
}

export function getCardLevelValueHint(level: number): string {
  return (
    CARD_LEVEL_HINTS[level] ??
    `Level ${level} — requires character level ${level} or higher.`
  );
}

export function getAttackModifierHint(modifier: string): string {
  const num = Number.parseInt(modifier.replace(/[^0-9-]/g, ''), 10);
  if (Number.isNaN(num)) return REFERENCE_GLOSSARY.attackModifier;
  if (num === 0) return 'd20 attack roll with no bonus vs PC Evasion.';
  if (num > 0) {
    return `d20 + ${num} vs PC Evasion — higher is easier to hit.`;
  }
  return `d20 ${num} vs PC Evasion — harder to hit.`;
}

export function getWeaponDamageValueHint(
  formattedDamage: string,
  isPhysical: boolean
): string {
  const typeLine = isPhysical
    ? 'Physical — Armor Slots can lower damage one threshold step (not direct damage).'
    : 'Magic — apply resistance/immunity first; some armor blocks Armor Slots vs magic.';
  const profile = formattedDamage.replace(/ (phys|mag)$/, '');
  return `On a hit, roll damage equal to your Proficiency using this weapon (${profile}). ${typeLine}`;
}

export function getAdversaryDamageValueHint(
  damage: string,
  attackName: string
): string {
  return `On a hit with ${attackName}, deal ${damage}. Compare to the target’s thresholds to mark HP.`;
}

export function getMajorThresholdValueHint(
  major: number,
  severe: number
): string {
  return `Damage below ${major} → 1 HP. From ${major} to ${severe - 1} → 2 HP.`;
}

export function getSevereThresholdValueHint(severe: number): string {
  return `Damage ${severe} or higher → 3 HP (optional Massive: ≥ ${severe * 2} → 4 HP).`;
}

export function getAdversaryThresholdsValueHint(
  thresholds:
    | { major?: number | null; severe?: number | null; massive?: number | null }
    | string
): string {
  if (
    typeof thresholds === 'object' &&
    thresholds.major != null &&
    thresholds.severe != null
  ) {
    return `Below ${thresholds.major} → 1 HP; ${thresholds.major}–${thresholds.severe - 1} → 2 HP; ${thresholds.severe}+ → 3 HP.`;
  }
  if (typeof thresholds === 'string') {
    return `${thresholds} — same threshold rules as PCs (1–3 HP per hit).`;
  }
  return 'Same threshold rules as PCs: below Major → 1 HP, Major → 2 HP, Severe → 3 HP.';
}
