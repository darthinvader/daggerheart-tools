/** SRD tier equipment price midpoints (handfuls), aligned with loot gold ranges. */
const TIER_PRICE_HANDFULS: Record<number, number> = {
  1: 3,
  2: 7,
  3: 30,
  4: 50,
};

/** Estimate worn-gear list price from tier when no explicit cost exists. */
export function estimateWornGearPriceHandfuls(tier: string | number): number {
  const tierNum = Math.min(4, Math.max(1, Number(tier) || 1));
  return TIER_PRICE_HANDFULS[tierNum] ?? TIER_PRICE_HANDFULS[1];
}
