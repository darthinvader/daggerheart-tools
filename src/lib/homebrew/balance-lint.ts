/**
 * Balance linter — compares homebrew stats against the SRD tier baselines
 * (Improvised Statistics by Tier, Environment Statistics by Tier, official
 * class ranges) and the Homebrew Kit's structural rules. Pure functions.
 */
import type { TierNumber } from './guidance';
import {
  ADVERSARY_STATS_BY_TIER,
  ENVIRONMENT_STATS_BY_TIER,
  parseTierNumber,
} from './guidance';

export interface BalanceIssue {
  field: string;
  message: string;
  severity: 'warning' | 'info';
}

const warn = (field: string, message: string): BalanceIssue => ({
  field,
  message,
  severity: 'warning',
});
const info = (field: string, message: string): BalanceIssue => ({
  field,
  message,
  severity: 'info',
});

// =====================================================================================
// Adversary
// =====================================================================================

export interface AdversaryBalanceInput {
  tier?: unknown;
  role?: string;
  difficulty?: number | null;
  majorThreshold?: number | null;
  severeThreshold?: number | null;
  hitPoints?: number | null;
  stress?: number | null;
  attackModifier?: number | null;
  /** Standard-attack damage, e.g. "2d8+3". */
  damageDice?: string | null;
  features?: { name?: string; type?: string; text?: string }[];
}

/** Average of a dice expression like "2d8+3" (returns null when unparseable). */
export function averageDiceValue(dice: string): number | null {
  const match = dice.trim().match(/^(\d+)d(\d+)\s*([+-]\s*\d+)?$/i);
  if (!match) return null;
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const mod = match[3] ? Number(match[3].replace(/\s/g, '')) : 0;
  return count * ((sides + 1) / 2) + mod;
}

/** Average of the tier's low/high standard-attack damage suggestions. */
function tierDamageRange(tier: TierNumber): [number, number] {
  const stats = ADVERSARY_STATS_BY_TIER[tier];
  const low = averageDiceValue(stats.damageDiceLow) ?? 0;
  const high = averageDiceValue(stats.damageDiceHigh) ?? 0;
  return [low, high];
}

type AdversaryTierStats = (typeof ADVERSARY_STATS_BY_TIER)[TierNumber];

function checkAdversaryDifficulty(
  input: AdversaryBalanceInput,
  tier: TierNumber,
  base: AdversaryTierStats,
  role: string
): BalanceIssue[] {
  if (input.difficulty == null) return [];
  const diff = input.difficulty;
  const issues: BalanceIssue[] = [];
  if (Math.abs(diff - base.difficulty) > 4) {
    issues.push(
      warn(
        'difficulty',
        `Difficulty ${diff} is far from the Tier ${tier} baseline of ${base.difficulty} — double-check the math.`
      )
    );
  } else if (diff !== base.difficulty) {
    issues.push(
      info(
        'difficulty',
        `Tier ${tier} baseline Difficulty is ${base.difficulty} (yours: ${diff}).`
      )
    );
  }
  if (role === 'Minion' && diff > base.difficulty) {
    issues.push(
      info(
        'difficulty',
        'Minions tend to have a low Difficulty for their tier (SRD).'
      )
    );
  }
  if (role === 'Bruiser' && diff > base.difficulty + 1) {
    issues.push(
      info(
        'difficulty',
        'Bruisers usually have average-or-lower Difficulty and win with HP and thresholds.'
      )
    );
  }
  return issues;
}

function checkAdversaryThresholds(
  input: AdversaryBalanceInput,
  tier: TierNumber,
  base: AdversaryTierStats
): BalanceIssue[] {
  if (input.majorThreshold == null || input.severeThreshold == null) return [];
  const issues: BalanceIssue[] = [];
  if (input.severeThreshold <= input.majorThreshold) {
    issues.push(
      warn(
        'severeThreshold',
        'Severe threshold must be higher than the Major threshold.'
      )
    );
  }
  if (input.majorThreshold > base.majorThreshold + 8) {
    issues.push(
      info(
        'majorThreshold',
        `Major threshold is well above the Tier ${tier} baseline of ${base.majorThreshold} — expect long fights.`
      )
    );
  }
  return issues;
}

function checkAdversaryAttackModifier(
  input: AdversaryBalanceInput,
  tier: TierNumber,
  base: AdversaryTierStats
): BalanceIssue[] {
  if (input.attackModifier == null) return [];
  if (Math.abs(input.attackModifier - base.attackModifier) <= 2) return [];
  return [
    warn(
      'attackModifier',
      `Attack modifier ${input.attackModifier >= 0 ? '+' : ''}${input.attackModifier} is far from the Tier ${tier} baseline of +${base.attackModifier}.`
    ),
  ];
}

function checkAdversaryDamage(
  input: AdversaryBalanceInput,
  tier: TierNumber,
  base: AdversaryTierStats
): BalanceIssue[] {
  if (!input.damageDice) return [];
  const avg = averageDiceValue(input.damageDice);
  if (avg == null) return [];
  const [low, high] = tierDamageRange(tier);
  if (avg > high * 1.5) {
    return [
      warn(
        'damageDice',
        `Average damage ~${avg.toFixed(1)} is well above the Tier ${tier} band (${base.damageDiceLow}–${base.damageDiceHigh}).`
      ),
    ];
  }
  if (avg < low * 0.6) {
    return [
      info(
        'damageDice',
        `Average damage ~${avg.toFixed(1)} is below the Tier ${tier} band (${base.damageDiceLow}–${base.damageDiceHigh}) — fine for Support/Minion, weak otherwise.`
      ),
    ];
  }
  return [];
}

function checkAdversaryHitPoints(
  input: AdversaryBalanceInput,
  role: string
): BalanceIssue[] {
  if (input.hitPoints == null) return [];
  const issues: BalanceIssue[] = [];
  if (role === 'Solo' && input.hitPoints < 8) {
    issues.push(
      info(
        'hitPoints',
        'Solos need high HP to threaten a whole party (SRD suggests 10+).'
      )
    );
  }
  if (input.hitPoints > 12 && role !== 'Solo') {
    issues.push(
      info(
        'hitPoints',
        'Very high HP for a non-Solo — most adversaries fall in the 3–8 range.'
      )
    );
  }
  return issues;
}

function checkAdversaryFeatures(
  input: AdversaryBalanceInput,
  role: string
): BalanceIssue[] {
  const features = input.features ?? [];
  const featureText = features
    .map(f => `${f.name ?? ''} ${f.text ?? ''}`)
    .join(' ');
  const issues: BalanceIssue[] = [];
  // Adversaries gaining Fear is legal; "target gains Fear" (a PC) is not.
  if (/target[^.]*gains?\s+(?:a\s+|1\s+)?fear/i.test(featureText)) {
    issues.push(
      warn(
        'features',
        'Adversary features must never make PCs gain Fear (Homebrew Kit, asymmetry rule).'
      )
    );
  }
  if (role === 'Horde' && !/horde/i.test(featureText)) {
    issues.push(
      info(
        'features',
        'Hordes need a "Horde (XdY)" feature that halves their damage below half HP.'
      )
    );
  }
  if (role === 'Minion' && !/minion\s*\(/i.test(featureText)) {
    issues.push(
      info(
        'features',
        'Minions need a "Minion (X)" feature — the damage that defeats each additional Minion (usually 3–15 by tier).'
      )
    );
  }
  if (role === 'Solo' && !/relentless|spotlighted/i.test(featureText)) {
    issues.push(
      info(
        'features',
        'Solos usually have "Relentless" or another way to act multiple times per GM turn.'
      )
    );
  }
  return issues;
}

export function lintAdversaryBalance(
  input: AdversaryBalanceInput
): BalanceIssue[] {
  const tier = parseTierNumber(input.tier);
  if (!tier) {
    if (input.tier != null && input.tier !== '') {
      return [
        info('tier', 'Custom tier — baseline checks need a tier of 1–4.'),
      ];
    }
    return [];
  }
  const base = ADVERSARY_STATS_BY_TIER[tier];
  const role = typeof input.role === 'string' ? input.role : '';

  return [
    ...checkAdversaryDifficulty(input, tier, base, role),
    ...checkAdversaryThresholds(input, tier, base),
    ...checkAdversaryAttackModifier(input, tier, base),
    ...checkAdversaryDamage(input, tier, base),
    ...checkAdversaryHitPoints(input, role),
    ...checkAdversaryFeatures(input, role),
  ];
}

// =====================================================================================
// Environment
// =====================================================================================

export interface EnvironmentBalanceInput {
  tier?: unknown;
  difficulty?: number | null;
  impulses?: string[];
  features?: { name?: string; text?: string; questions?: string[] }[];
}

export function lintEnvironmentBalance(
  input: EnvironmentBalanceInput
): BalanceIssue[] {
  const issues: BalanceIssue[] = [];
  const tier = parseTierNumber(input.tier);
  if (tier && input.difficulty != null) {
    const base = ENVIRONMENT_STATS_BY_TIER[tier];
    if (Math.abs(input.difficulty - base.difficulty) > 4) {
      issues.push(
        warn(
          'difficulty',
          `Difficulty ${input.difficulty} is far from the Tier ${tier} environment baseline of ${base.difficulty}.`
        )
      );
    }
  }
  if (!input.impulses || input.impulses.filter(Boolean).length === 0) {
    issues.push(
      info(
        'impulses',
        'Environments need 2–4 impulses — verb-first ways the scene pushes on the PCs ("bar crossing, carry away the unready").'
      )
    );
  }
  const features = input.features ?? [];
  if (features.length === 0) {
    issues.push(
      info(
        'features',
        'Add at least one feature — environment features are the GM moves of the scene.'
      )
    );
  }
  const withoutQuestions = features.filter(
    f => !f.questions || f.questions.filter(Boolean).length === 0
  );
  if (features.length > 0 && withoutQuestions.length === features.length) {
    issues.push(
      info(
        'features',
        'SRD environments put italicized questions under each feature to fuel plot hooks — add at least one.'
      )
    );
  }
  return issues;
}

// =====================================================================================
// Domain card
// =====================================================================================

export interface DomainCardBalanceInput {
  level?: number | null;
  recallCost?: number | null;
  type?: string;
}

export function lintDomainCardBalance(
  input: DomainCardBalanceInput
): BalanceIssue[] {
  const issues: BalanceIssue[] = [];
  const level = input.level ?? null;
  const recall = input.recallCost ?? null;
  if (level != null && (level < 1 || level > 10)) {
    issues.push(warn('level', 'Domain card levels run 1–10.'));
  }
  if (recall != null) {
    if (recall > 2 && (level == null || level <= 4)) {
      issues.push(
        info(
          'recallCost',
          'Recall costs of 3–4 are reserved for powerful or high-level cards (Homebrew Kit).'
        )
      );
    }
    if (recall > 4) {
      issues.push(
        warn(
          'recallCost',
          'Recall costs above 4 are extreme — even grimoires sit around 2.'
        )
      );
    }
  }
  if (input.type === 'grimoire' && recall != null && recall > 3) {
    issues.push(
      info('recallCost', 'Grimoires typically sit at a recall cost of ~2.')
    );
  }
  return issues;
}

// =====================================================================================
// Class
// =====================================================================================

export interface ClassBalanceInput {
  startingEvasion?: number | null;
  startingHitPoints?: number | null;
  domains?: string[];
  hopeFeature?: { name?: string; hopeCost?: number } | null;
  classFeatures?: { name?: string }[];
}

function checkClassStatRanges(
  evasion: number | null,
  hp: number | null
): BalanceIssue[] {
  const issues: BalanceIssue[] = [];
  if (evasion != null && (evasion < 9 || evasion > 12)) {
    issues.push(
      warn(
        'startingEvasion',
        `Official classes start with Evasion 9–12 (yours: ${evasion}).`
      )
    );
  }
  if (hp != null && (hp < 5 || hp > 7)) {
    issues.push(
      warn(
        'startingHitPoints',
        `Official classes start with 5–7 HP (yours: ${hp}).`
      )
    );
  }
  return issues;
}

function checkClassEvasionHpTradeoff(
  evasion: number | null,
  hp: number | null
): BalanceIssue[] {
  if (evasion == null || hp == null) return [];
  // Official spread: Evasion 9↔HP 7, Evasion 11–12↔HP 5.
  if (evasion >= 12 && hp >= 7) {
    return [
      warn(
        'startingEvasion',
        'Evasion 12 with 7 HP breaks the Evasion↔HP tradeoff — high Evasion classes get fewer HP.'
      ),
    ];
  }
  if (evasion <= 9 && hp <= 5) {
    return [
      info(
        'startingHitPoints',
        'Evasion 9 classes usually get the full 7 HP to compensate.'
      ),
    ];
  }
  return [];
}

function checkClassFeatures(input: ClassBalanceInput): BalanceIssue[] {
  const issues: BalanceIssue[] = [];
  if (input.domains && input.domains.length !== 2) {
    issues.push(warn('domains', 'Every class has exactly two domains.'));
  }
  if (!input.hopeFeature?.name) {
    issues.push(warn('hopeFeature', 'Every class needs a Hope feature.'));
  } else if ((input.hopeFeature.hopeCost ?? 0) < 1) {
    issues.push(warn('hopeFeature', 'Hope features cost at least 1 Hope.'));
  }
  if (!input.classFeatures || input.classFeatures.length === 0) {
    issues.push(warn('classFeatures', 'Add at least one class feature.'));
  }
  return issues;
}

export function lintClassBalance(input: ClassBalanceInput): BalanceIssue[] {
  const evasion = input.startingEvasion ?? null;
  const hp = input.startingHitPoints ?? null;
  return [
    ...checkClassStatRanges(evasion, hp),
    ...checkClassEvasionHpTradeoff(evasion, hp),
    ...checkClassFeatures(input),
  ];
}

// =====================================================================================
// Ancestry / community structure
// =====================================================================================

export function lintAncestryStructure(featureCount: number): BalanceIssue[] {
  if (featureCount !== 2) {
    return [
      warn(
        'features',
        `Ancestries have exactly two features — a top feature (what it IS) and a bottom feature (what it DOES). Yours has ${featureCount}.`
      ),
    ];
  }
  return [];
}

export function lintCommunityStructure(featureCount: number): BalanceIssue[] {
  if (featureCount > 1) {
    return [
      info(
        'features',
        'Communities usually have a single passive cultural feature ("I\'m <community>, so of course I know how to…").'
      ),
    ];
  }
  return [];
}
