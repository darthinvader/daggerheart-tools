export type IdentityTraitVisualKind =
  | 'eyes'
  | 'hair'
  | 'skin'
  | 'body'
  | 'clothing'
  | 'mannerisms'
  | 'other';

export type TraitVisual = {
  swatch?: string;
  swatchSecondary?: string;
  variant?: 'solid' | 'glow' | 'split' | 'muted';
};

const COLOR_WORDS: Record<string, string> = {
  amber: '#f59e0b',
  black: '#171717',
  blonde: '#fde68a',
  blue: '#3b82f6',
  bronze: '#b45309',
  brown: '#92400e',
  copper: '#c27803',
  ebony: '#1c1917',
  emerald: '#10b981',
  fair: '#fdebd3',
  golden: '#eab308',
  gray: '#9ca3af',
  grey: '#9ca3af',
  green: '#22c55e',
  hazel: '#a3a36d',
  olive: '#a3b18a',
  orange: '#f97316',
  pale: '#fef3c7',
  pink: '#f472b6',
  purple: '#a855f7',
  red: '#ef4444',
  silver: '#cbd5e1',
  tan: '#d2b48c',
  violet: '#8b5cf6',
  white: '#f8fafc',
  yellow: '#facc15',
  auburn: '#9a3412',
};

const SPECIAL_EYE: Record<string, TraitVisual> = {
  heterochromatic: {
    swatch: '#3b82f6',
    swatchSecondary: '#a855f7',
    variant: 'split',
  },
  glowing: { swatch: '#22d3ee', variant: 'glow' },
  catlike: { swatch: '#eab308', variant: 'glow' },
  'slitted pupils': { swatch: '#84cc16', variant: 'glow' },
};

const SPECIAL_HAIR: Record<string, TraitVisual> = {
  bald: { variant: 'muted' },
  'flame-like': {
    swatch: '#f97316',
    swatchSecondary: '#ef4444',
    variant: 'split',
  },
  multicolored: {
    swatch: '#a855f7',
    swatchSecondary: '#22c55e',
    variant: 'split',
  },
};

const SPECIAL_SKIN: Record<string, TraitVisual> = {
  luminescent: { swatch: '#67e8f9', variant: 'glow' },
  iridescent: {
    swatch: '#c084fc',
    swatchSecondary: '#22d3ee',
    variant: 'split',
  },
  scaled: { swatch: '#059669', variant: 'solid' },
};

function matchColorWord(value: string): string | undefined {
  const lower = value.toLowerCase().trim();
  if (COLOR_WORDS[lower]) return COLOR_WORDS[lower];

  for (const [word, color] of Object.entries(COLOR_WORDS)) {
    if (lower.includes(word)) return color;
  }

  return undefined;
}

function matchSpecial(
  value: string,
  table: Record<string, TraitVisual>
): TraitVisual | undefined {
  const lower = value.toLowerCase().trim();
  for (const [key, visual] of Object.entries(table)) {
    if (lower === key || lower.includes(key)) return visual;
  }
  return undefined;
}

/** Map a trait value to optional swatch colors for read UI and suggestion lists. */
export function getTraitVisual(
  kind: IdentityTraitVisualKind,
  value: string
): TraitVisual | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (kind === 'eyes') {
    const special = matchSpecial(trimmed, SPECIAL_EYE);
    if (special) return special;
    const swatch = matchColorWord(trimmed);
    return swatch ? { swatch, variant: 'solid' } : null;
  }

  if (kind === 'hair') {
    const special = matchSpecial(trimmed, SPECIAL_HAIR);
    if (special) return special;
    const swatch = matchColorWord(trimmed);
    return swatch ? { swatch, variant: 'solid' } : null;
  }

  if (kind === 'skin') {
    const special = matchSpecial(trimmed, SPECIAL_SKIN);
    if (special) return special;
    const swatch = matchColorWord(trimmed);
    return swatch ? { swatch, variant: 'solid' } : null;
  }

  return null;
}

export function traitVisualKindFromField(
  field: keyof import('@/lib/schemas/character-state').DescriptionDetails
): IdentityTraitVisualKind {
  return field;
}
