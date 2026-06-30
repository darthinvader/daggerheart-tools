/** Shared weapon/wheelchair damage dice formatting. */
export interface DamageDiceInput {
  count: number;
  diceType: number;
  modifier: number;
  type?: string;
}

export type FormatDamageStyle = 'compact' | 'abbrev' | 'full' | 'label';

function formatDamageType(type: string, style: FormatDamageStyle): string {
  const isPhysical =
    type === 'phy' || type === 'physical' || type === 'Physical';
  if (style === 'abbrev') {
    return isPhysical ? 'phys' : 'mag';
  }
  if (style === 'full') {
    return isPhysical ? 'physical' : 'magical';
  }
  return isPhysical ? 'Physical' : 'Magic';
}

/** Parse homebrew/legacy dice type strings (`8`, `d8`) into a numeric sides value. */
function parseLooseDiceType(diceType?: string | number): number | undefined {
  if (typeof diceType === 'number' && diceType > 0) return diceType;
  if (!diceType) return undefined;
  const match = String(diceType).match(/d?(\d+)/i);
  return match ? Number(match[1]) : undefined;
}

/** Format damage when dice fields may be partial or string-typed (homebrew). */
export function formatLooseDamageDice(
  damage:
    | {
        diceType?: string | number;
        count?: number;
        modifier?: number;
        type?: string;
      }
    | undefined
    | null,
  style: FormatDamageStyle = 'full'
): string | null {
  if (!damage) return null;
  const diceType = parseLooseDiceType(damage.diceType);
  if (!diceType) return null;
  return formatDamageDice(
    {
      count: damage.count ?? 1,
      diceType,
      modifier: damage.modifier ?? 0,
      type: damage.type,
    },
    style
  );
}

/** Format damage dice; returns null when input is missing. */
export function formatDamageDice(
  damage: DamageDiceInput | undefined | null,
  style: FormatDamageStyle = 'compact'
): string | null {
  if (!damage) return null;

  const base = `${damage.count}d${damage.diceType}`;
  const mod =
    damage.modifier > 0
      ? `+${damage.modifier}`
      : damage.modifier < 0
        ? String(damage.modifier)
        : '';
  const dice = `${base}${mod}`;

  if (!damage.type || style === 'compact') {
    return dice;
  }

  return `${dice} ${formatDamageType(damage.type, style)}`;
}

/** Like `formatDamageDice`, but accepts partial dice and uses `-` when empty. */
export function formatDamageDiceLabel(
  damage:
    | {
        count?: number;
        diceType?: number;
        modifier?: number;
        type?: string;
      }
    | undefined
    | null,
  style: FormatDamageStyle = 'label'
): string {
  if (!damage?.diceType) return '-';

  return (
    formatDamageDice(
      {
        count: damage.count ?? 1,
        diceType: damage.diceType,
        modifier: damage.modifier ?? 0,
        type: damage.type,
      },
      style
    ) ?? '-'
  );
}
