/**
 * Key-terms linter for homebrew text — flags D&D-isms and off-SRD vocabulary
 * so homebrew reads like Daggerheart. Pure functions, no React.
 */

export interface KeyTermIssue {
  /** The matched text as written. */
  term: string;
  /** What to write instead, and why. */
  suggestion: string;
  /** Character offset of the match in the source text. */
  index: number;
  severity: 'warning' | 'info';
}

interface KeyTermRule {
  pattern: RegExp;
  suggestion: string;
  severity: 'warning' | 'info';
}

const KEY_TERM_RULES: KeyTermRule[] = [
  {
    pattern: /\bDC\s*\d*\b/,
    suggestion:
      'Use "Difficulty" instead of "DC" — e.g. "Difficulty 15" or "Agility Reaction Roll (15)".',
    severity: 'warning',
  },
  {
    pattern: /\bDifficulty Class\b/i,
    suggestion: 'Use "Difficulty" instead of "Difficulty Class".',
    severity: 'warning',
  },
  {
    pattern: /\bArmor Class\b|\bAC\s*\d+\b/i,
    suggestion:
      'Use "Evasion" instead of "Armor Class"/"AC" — attacks roll against a target\'s Evasion.',
    severity: 'warning',
  },
  {
    pattern: /\bsaving throws?\b|\bmakes? a \w+ save\b/i,
    suggestion:
      'Daggerheart has no saving throws — use a reaction roll that names a trait, e.g. "Agility Reaction Roll (15)".',
    severity: 'warning',
  },
  {
    pattern: /\bspell slots?\b/i,
    suggestion:
      'Daggerheart has no spell slots — price magic with Stress, Hope, a countdown, or uses per rest/session.',
    severity: 'warning',
  },
  {
    pattern: /\binitiative\b/i,
    suggestion:
      'Daggerheart has no initiative — play flows through the spotlight; the GM spends Fear to act.',
    severity: 'warning',
  },
  {
    pattern: /\b[Dd]ungeon [Mm]aster\b|\bDM\b/,
    suggestion: 'Use "GM" (Game Master) instead of "DM".',
    severity: 'info',
  },
  {
    pattern: /\balignment\b/i,
    suggestion:
      'Daggerheart has no alignment system — use Motives & Tactics to describe behavior.',
    severity: 'info',
  },
  {
    pattern: /\bproficiency bonus\b/i,
    suggestion:
      'In Daggerheart, Proficiency is the number of damage dice a weapon rolls (1–6) — it is not added to rolls.',
    severity: 'warning',
  },
  {
    pattern: /\bchallenge rating\b|\bCR\s*\d+\b/i,
    suggestion:
      'Daggerheart has no Challenge Rating — balance with tier baselines and Battle Points.',
    severity: 'warning',
  },
  {
    pattern: /\b(\d+)\s*times?\s+per\s+day\b/i,
    suggestion:
      'Prefer "per rest", "per session", or "per long rest" over "per day".',
    severity: 'info',
  },
  {
    pattern: /\bcreatures?\b/i,
    suggestion:
      'Daggerheart features usually say "target" (or "PC"/"adversary") rather than "creature".',
    severity: 'info',
  },
];

/** Scan homebrew text for off-SRD terminology. Returns issues in match order. */
export function lintKeyTerms(text: string): KeyTermIssue[] {
  if (!text) return [];
  const issues: KeyTermIssue[] = [];
  for (const rule of KEY_TERM_RULES) {
    const global = new RegExp(rule.pattern.source, `${rule.pattern.flags}g`);
    for (const match of text.matchAll(global)) {
      issues.push({
        term: match[0],
        suggestion: rule.suggestion,
        index: match.index ?? 0,
        severity: rule.severity,
      });
    }
  }
  return issues.sort((a, b) => a.index - b.index);
}

/** Lint several named fields at once, tagging each issue with its field. */
export function lintKeyTermFields(
  fields: Record<string, string | undefined>
): (KeyTermIssue & { field: string })[] {
  return Object.entries(fields).flatMap(([field, value]) =>
    lintKeyTerms(value ?? '').map(issue => ({ ...issue, field }))
  );
}
