import type { RangeBand } from '@/lib/types/measurement';

/** Approximate metric distances for each Daggerheart range band (from SRD ft equivalents). */
const RANGE_DISTANCES_M: Record<RangeBand, number> = {
  Melee: 2,
  'Very Close': 5,
  Close: 9,
  Far: 18,
  'Very Far': 37,
};

const RANGE_BANDS = new Set<string>(Object.keys(RANGE_DISTANCES_M));

function isRangeBand(range: string): range is RangeBand {
  return RANGE_BANDS.has(range);
}

/**
 * Format a range string with an appended distance annotation.
 * Returns e.g. "Close (~9 m)". Unknown ranges pass through unchanged.
 */
export function formatRangeWithDistance(range: string): string {
  if (!isRangeBand(range)) return range;
  const distance = RANGE_DISTANCES_M[range];
  return `${range} (~${distance} m)`;
}
