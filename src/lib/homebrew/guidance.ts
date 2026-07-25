/**
 * Homebrew design guidance condensed from the official Daggerheart Homebrew Kit
 * and SRD Chapter 4 (Improvising Adversaries / Environments).
 *
 * Pure data + lookups — safe to import from anywhere in `src/lib/`.
 */

export interface GuidanceSection {
  title: string;
  body: string;
  tips: string[];
}

export interface HomebrewGuidance {
  summary: string;
  sections: GuidanceSection[];
}

// =====================================================================================
// The seven design principles (Homebrew Kit)
// =====================================================================================

export const DESIGN_PRINCIPLES: GuidanceSection[] = [
  {
    title: 'Balance narrative and dynamic combat',
    body: 'Great homebrew works in both fiction-first scenes and tactical fights. A feature should spark story ideas and still matter when dice hit the table.',
    tips: [],
  },
  {
    title: 'Streamline, then streamline again',
    body: 'Cut every word and mechanic that does not pull its weight. If a rule needs a paragraph of explanation, it needs another pass.',
    tips: [],
  },
  {
    title: 'Make it tactile',
    body: 'Use the physical language of the game: mark Stress, spend Hope, place tokens, tick countdowns. Concrete verbs beat abstract bonuses.',
    tips: [],
  },
  {
    title: 'Limit cognitive load',
    body: 'A player should grasp the feature after one read. Avoid stacking conditions, exceptions, and bookkeeping.',
    tips: [],
  },
  {
    title: 'Embrace collaboration',
    body: 'Leave room for the table to co-author. Features that ask questions or invite player input age better than closed ones.',
    tips: [],
  },
  {
    title: 'Design for flexibility',
    body: 'Content should survive reskinning and tier scaling. Tie power to tier, Proficiency, or level so it travels across campaigns.',
    tips: [],
  },
  {
    title: 'Think asymmetrically',
    body: 'PC features target adversary mechanics; adversary features target PCs. The two sides of the screen play by different rules — lean into it.',
    tips: [
      'Adversary features never make PCs gain Fear and never touch Armor Slots, deal direct HP damage, or strip Hope without a roll.',
      'PC-facing reaction rolls always name a trait, e.g. "Agility Reaction Roll (15)".',
      'Adversary-side reaction rolls are written "Reaction Roll (X)".',
    ],
  },
];

// =====================================================================================
// SRD Chapter 4 — Improvised Statistics by Tier
// =====================================================================================

export type TierNumber = 1 | 2 | 3 | 4;

export interface AdversaryTierStats {
  attackModifier: number;
  /** Suggested standard-attack damage range, low to high end. */
  damageDiceLow: string;
  damageDiceHigh: string;
  difficulty: number;
  majorThreshold: number;
  severeThreshold: number;
}

/** SRD "Improvised Statistics by Tier" table (Ch. 4). */
export const ADVERSARY_STATS_BY_TIER: Record<TierNumber, AdversaryTierStats> = {
  1: {
    attackModifier: 1,
    damageDiceLow: '1d6+2',
    damageDiceHigh: '1d12+4',
    difficulty: 11,
    majorThreshold: 7,
    severeThreshold: 12,
  },
  2: {
    attackModifier: 2,
    damageDiceLow: '2d6+3',
    damageDiceHigh: '2d12+4',
    difficulty: 14,
    majorThreshold: 10,
    severeThreshold: 20,
  },
  3: {
    attackModifier: 3,
    damageDiceLow: '3d8+3',
    damageDiceHigh: '3d12+5',
    difficulty: 17,
    majorThreshold: 20,
    severeThreshold: 32,
  },
  4: {
    attackModifier: 4,
    damageDiceLow: '4d8+10',
    damageDiceHigh: '4d12+15',
    difficulty: 20,
    majorThreshold: 25,
    severeThreshold: 45,
  },
};

export interface EnvironmentTierStats {
  damageDiceLow: string;
  damageDiceHigh: string;
  difficulty: number;
}

/** SRD "Environment Statistics by Tier" table (Ch. 4). */
export const ENVIRONMENT_STATS_BY_TIER: Record<
  TierNumber,
  EnvironmentTierStats
> = {
  1: { damageDiceLow: '1d6+1', damageDiceHigh: '1d8+3', difficulty: 11 },
  2: { damageDiceLow: '2d6+3', damageDiceHigh: '2d10+2', difficulty: 14 },
  3: { damageDiceLow: '3d8+3', damageDiceHigh: '3d10+1', difficulty: 17 },
  4: { damageDiceLow: '4d8+3', damageDiceHigh: '4d10+10', difficulty: 20 },
};

/** Role-specific stat tendencies relative to the tier baseline (SRD Ch. 4). */
export const ADVERSARY_ROLE_NOTES: Record<string, string> = {
  Bruiser:
    'Average-or-lower attack modifier and Difficulty; higher-than-average HP and slightly higher thresholds. Attacks usually deal Major or Severe damage.',
  Horde:
    'Standard attack deals high damage, reduced by roughly half once the Horde has marked half or more of its HP.',
  Leader:
    'Commands and reinforces other adversaries. Features that spotlight, summon, or buff allies; defeat should swing the battle.',
  Minion:
    'Low Difficulty for the tier. Flat standard-attack damage (usually 1–5) shared with "Group Attack"; "Minion (X)" sets the damage needed to drop extra Minions — usually 3–15 by tier.',
  Ranged:
    'High damage at distance, fragile up close. Keep them behind Standards and Bruisers.',
  Skulk:
    'Ambushers and infiltrators. Evasion tricks, repositioning, and burst damage from hiding.',
  Social:
    'Built for intrigue over combat. Features manipulate, deceive, or gather information.',
  Solo: 'High damage, high HP, and features that grant extra actions (like "Relentless") or area-of-effect attacks. A Solo alone should threaten the whole party.',
  Standard:
    'Average everything for the tier — use the improvised stats table directly. Their identity comes from features, not numbers.',
  Support:
    'Similar or slightly weaker stats than Standards, low damage, middling HP, higher Stress (they mark Stress to fuel their actions).',
};

// =====================================================================================
// Battle Points (SRD Ch. 4) — for encounter-balance hints
// =====================================================================================

export const BATTLE_POINTS = {
  baseFormula: '3 × number of PCs + 2',
  costs: [
    { label: 'Group of Minions (party-sized)', cost: 1 },
    { label: 'Social or Support', cost: 1 },
    { label: 'Horde, Ranged, Skulk, or Standard', cost: 2 },
    { label: 'Leader', cost: 3 },
    { label: 'Bruiser', cost: 4 },
    { label: 'Solo', cost: 5 },
  ],
  adjustments: [
    '−1 if the fight should be less difficult or shorter',
    '−2 if using 2 or more Solo adversaries',
    '−2 if all adversary damage rolls get +1d4 (or +2)',
    '+1 for each adversary from a lower tier',
    '+1 if no Bruisers, Hordes, Leaders, or Solos',
    '+2 if the fight should be more dangerous or longer',
  ],
} as const;

// =====================================================================================
// Per-content-type guidance (Homebrew Kit)
// =====================================================================================

const HOMEBREW_GUIDANCE: Record<string, HomebrewGuidance> = {
  adversary: {
    summary:
      'Adversaries target PCs: they make targets mark Armor, Stress, or lose Hope — never gain Fear. Start from the tier baseline, then let features carry the identity.',
    sections: [
      {
        title: 'Start from the tier table',
        body: 'Pick a tier, take the baseline stats below, then nudge one or two numbers toward the concept (a lumbering brute gets lower Difficulty and higher thresholds).',
        tips: [
          'Moving a stat block up to Tier 3–4? Also raise HP and Stress by 1–3.',
          'Scaling up: add a new feature instead of only inflating numbers. Scaling down: cut the most powerful feature.',
        ],
      },
      {
        title: 'Motives & Tactics drive features',
        body: 'Every feature should express a motive or tactic. A bandit who "pins down" heroes wants Restrain; one who "keeps the loot" wants escape reactions.',
        tips: [],
      },
      {
        title: 'Feature anatomy',
        body: 'Trigger → roll → cost → range → effect → ending condition. Actions cost a spotlight or Stress; reactions have explicit triggers and work without the spotlight; passives always apply.',
        tips: [
          'PC-targeting reaction rolls name a trait: "Agility Reaction Roll (15)".',
          'Fear Features ("Spend a Fear to…") are your scene-defining buttons — one or two is plenty.',
        ],
      },
    ],
  },
  environment: {
    summary:
      'Environments organize a scene: impulses push the fiction, features are GM moves, and feature questions hook the story. They have no HP, thresholds, or Stress.',
    sections: [
      {
        title: 'Four types',
        body: 'Explorations hide mysteries, Socials present interpersonal challenges, Traversals make movement itself dangerous, Events are defined by what is happening rather than where.',
        tips: [
          'Any scene can happen in any environment — a duel in a Social space is great contrast.',
        ],
      },
      {
        title: 'Impulses',
        body: 'Impulses are how the place pushes and pulls on the people in it — "bar crossing, carry away the unready". Write 2–4 verb-first impulses before any mechanics.',
        tips: [],
      },
      {
        title: 'Features with questions',
        body: 'Each feature gets italicized questions that fuel plot hooks and connect the scene to the story. Features can be passives, actions, or reactions — used like adversary features as GM moves.',
        tips: [
          'Reserve Fear Features ("Spend a Fear to…") for the most impactful, scene-defining effects. Not every environment needs one.',
          'Scaling to a higher tier? Consider adding a Fear Feature. Scaling down? Cut the most powerful one.',
        ],
      },
    ],
  },
  ancestry: {
    summary:
      'Ancestries are physical and biological, never cultural. Exactly two features: the top is what the ancestry IS, the bottom is what it DOES.',
    sections: [
      {
        title: 'Top feature — what it is',
        body: 'The innate biology: movement or terrain tricks, senses, communication, extra HP or Stress, Hope gain, damage mitigation, reaction-roll bonuses, roll manipulation, experience bonuses.',
        tips: [],
      },
      {
        title: 'Bottom feature — what it does',
        body: 'The active expression: innate attacks, specialty defenses, Evasion manipulation, flight, stress management, information gathering, re-rolls, social leverage, downtime benefits.',
        tips: [],
      },
      {
        title: 'Guardrails',
        body: 'Avoid flat trait bonuses — they create a "best class" for the ancestry and age badly. Check mixed-ancestry combinations in both directions so neither pairing is dominant.',
        tips: ['Physical/biological only — culture belongs to communities.'],
      },
    ],
  },
  community: {
    summary:
      'Communities are passive cultural features, usually advantage in a situation. Frame it as "I\'m <community>, so of course I know how to…".',
    sections: [
      {
        title: 'Evocative naming',
        body: 'Names should sing: "ridgeborne", not "mountainborne". The name is the elevator pitch for the culture.',
        tips: [],
      },
      {
        title: 'One passive feature',
        body: 'Communities grant situational advantage or knowledge rooted in upbringing. Keep it passive — active buttons belong to ancestries and class features.',
        tips: [
          'Test: can a player say "I\'m from there, so of course I know how to handle this"? Then it fits.',
        ],
      },
    ],
  },
  domain_card: {
    summary:
      'A domain holds 21 cards: 3 at level 1, then 2 each at levels 2–10. Cards scale by tier, trait, Proficiency, or level and must read like conversation — they have to fit on a card.',
    sections: [
      {
        title: 'Structure',
        body: '21 cards per domain: 3 at level 1, 2 at each level 2–10. Types are ability, spell, or grimoire — grimoires are rare and Codex-domain only.',
        tips: [
          'Level 7 gets an "X-Touched" card that rewards a loadout of 4+ cards from this domain.',
          'Class-neutral: any class with this domain should find every card usable.',
        ],
      },
      {
        title: 'Recall cost',
        body: '0–2 is typical; 3–4 only for powerful or high-level cards; grimoires sit around 2; cards with a vault-tax effect can cost more.',
        tips: [],
      },
      {
        title: 'Limitations and power',
        body: 'Balance comes from limitations: resource costs (Stress, Hope, Armor), required rolls, usage limits, or tokens — at most one token card per domain. Level 10 is legendary, not godly.',
        tips: [
          'Feature formula: trigger → roll → cost → range → effect → ending condition. Frequency lives at the start, the end, or after the cost.',
        ],
      },
    ],
  },
  class: {
    summary:
      'Pick two domains, set starting Evasion (9–12) inversely against starting HP, then write a Hope feature and at least one class feature.',
    sections: [
      {
        title: 'Evasion ↔ HP balance',
        body: 'Starting Evasion runs 9–12 and trades off against starting Hit Points: the slipperier the class, the fewer HP it gets.',
        tips: [],
      },
      {
        title: 'Features',
        body: "Every class needs a Hope feature and at least one class feature. Class features must never be required to use the class's own domain cards — domains stand alone.",
        tips: [],
      },
    ],
  },
  subclass: {
    summary:
      'Subclasses deepen one class with a foundation, specialization, and mastery tier of features.',
    sections: [
      {
        title: 'Three tiers',
        body: 'Foundation (level 1) defines the fantasy, Specialization (level ~5) sharpens it, Mastery (level ~8) makes it sing. Each tier should be pickable without the others breaking.',
        tips: [],
      },
    ],
  },
  equipment: {
    summary:
      'Weapons and armor trade damage, traits, ranges, and burdens against each other inside a tier.',
    sections: [
      {
        title: 'Tier-appropriate numbers',
        body: "Keep damage dice and armor scores inside the tier's band — check official gear of the same tier and match the shape, not just the theme.",
        tips: [],
      },
    ],
  },
  item: {
    summary:
      'Items and loot give one clear moment of power. Consumables should be spent, not hoarded.',
    sections: [
      {
        title: 'One trick per item',
        body: 'The best items do one memorable thing. If you need a second paragraph, split it into two items.',
        tips: [],
      },
    ],
  },
};

/** Normalize a HomebrewContentType (or freeform string) to its guidance entry. */
export function getHomebrewGuidance(
  contentType: string
): HomebrewGuidance | null {
  return HOMEBREW_GUIDANCE[contentType] ?? null;
}

/** Parse common tier spellings ('1', 'Tier 1', 'tier_2', 3) into a TierNumber. */
export function parseTierNumber(tier: unknown): TierNumber | null {
  if (typeof tier === 'number' && tier >= 1 && tier <= 4) {
    return tier as TierNumber;
  }
  if (typeof tier === 'string') {
    const match = tier.match(/([1-4])/);
    if (match) return Number(match[1]) as TierNumber;
  }
  return null;
}
