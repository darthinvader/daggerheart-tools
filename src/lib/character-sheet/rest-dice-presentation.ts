/** Modifier line shown under the physical d4 result in the reveal UI. */
export interface RestDiceModifierLine {
  label: string;
  amount: number;
}

/** One d4 outcome plus flat modifiers (tier, party size, etc.). */
export interface RestDicePresentationLine {
  /** Optional slot label, e.g. "Move 1". */
  sublabel?: string;
  diceRoll: number;
  modifiers: RestDiceModifierLine[];
  total: number;
}

export interface RestDiceRollPresentation {
  headline?: string;
  lines: RestDicePresentationLine[];
}

export function recoveryLine(
  result: { diceRoll: number; tierBonus: number; total: number },
  sublabel?: string
): RestDicePresentationLine {
  return {
    sublabel,
    diceRoll: result.diceRoll,
    modifiers:
      result.tierBonus > 0 ? [{ label: 'Tier', amount: result.tierBonus }] : [],
    total: result.total,
  };
}

export function fearLine(
  fear: {
    diceRoll: number;
    partyBonus: number;
    total: number;
  },
  restType: 'short' | 'long'
): RestDicePresentationLine {
  const modifiers: RestDiceModifierLine[] = [];
  if (restType === 'long' && fear.partyBonus > 0) {
    modifiers.push({ label: 'Party', amount: fear.partyBonus });
  }
  return {
    diceRoll: fear.diceRoll,
    modifiers,
    total: fear.total,
  };
}

export function presentationHeadline(label?: string): string | undefined {
  return label?.trim() || undefined;
}

/** Hope + Fear d12 lines for project action rolls. */
export function dualityRollPresentation(
  hopeDie: number,
  fearDie: number,
  modifier = 0
): RestDiceRollPresentation {
  const total = hopeDie + fearDie + modifier;
  const modifierLines =
    modifier !== 0
      ? [{ label: 'Modifier', amount: modifier }]
      : ([] as RestDiceModifierLine[]);

  return {
    headline: 'Action roll — Hope + Fear',
    lines: [
      {
        sublabel: 'Hope d12',
        diceRoll: hopeDie,
        modifiers: [],
        total: hopeDie,
      },
      {
        sublabel: 'Fear d12',
        diceRoll: fearDie,
        modifiers: modifierLines,
        total,
      },
    ],
  };
}
