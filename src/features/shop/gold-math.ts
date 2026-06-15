import { GOLD_DENOM_META } from '@/features/gold/gold-denominations';
import type { Gold } from '@/lib/schemas/character-state';
import type { EstimatedCost } from '../characters/logic/cost';
import { normalizeHandfuls } from '../characters/logic/cost';

// =====================================================================================
// Gold ↔ Coins conversion
// =====================================================================================

/** Convert a Gold object to total coins (1 handful = 10 coins, 1 bag = 100, 1 chest = 1000). */
export function goldToCoins(gold: Gold): number {
  return (
    (gold.coins ?? 0) +
    gold.handfuls * 10 +
    gold.bags * 100 +
    gold.chests * 1000
  );
}

/** Convert total coins back to a Gold-compatible object. */
export function coinsToGold(
  totalCoins: number
): Pick<Gold, 'handfuls' | 'bags' | 'chests' | 'coins'> {
  const safe = Math.max(0, Math.round(totalCoins));
  const coins = safe % 10;
  const remaining = Math.floor(safe / 10);
  const { handfuls, bags, chests } = normalizeHandfuls(remaining);
  return { coins, handfuls, bags, chests };
}

// =====================================================================================
// EstimatedCost ↔ handfuls bridge
// =====================================================================================

/** Flatten an EstimatedCost to a single handful value for arithmetic. */
export function costToHandfuls(cost: EstimatedCost): number {
  return cost.handfuls + cost.bags * 10 + cost.chests * 100;
}

// =====================================================================================
// Affordability & subtraction
// =====================================================================================

/** Check whether the player can afford a price (in handfuls). */
export function canAfford(gold: Gold, priceHandfuls: number): boolean {
  const totalHandfuls =
    gold.handfuls +
    gold.bags * 10 +
    gold.chests * 100 +
    Math.floor((gold.coins ?? 0) / 10);
  return totalHandfuls >= priceHandfuls;
}

/**
 * Subtract a price (in handfuls) from a Gold object, returning a new Gold.
 * Preserves `showCoins` and `displayDenomination` from the original.
 * Returns undefined if insufficient funds.
 */
export function subtractGold(
  gold: Gold,
  priceHandfuls: number
): Gold | undefined {
  const totalCoins = goldToCoins(gold);
  const costCoins = priceHandfuls * 10;
  if (totalCoins < costCoins) return undefined;

  const remaining = coinsToGold(totalCoins - costCoins);
  return {
    ...remaining,
    showCoins: gold.showCoins,
    displayDenomination: gold.displayDenomination,
  };
}

// =====================================================================================
// Display formatting
// =====================================================================================

/** Convert handfuls to a breakdown of {chests, bags, handfuls, coins}. */
export function handfulsToGoldParts(totalHandfuls: number): {
  chests: number;
  bags: number;
  handfuls: number;
  coins: number;
} {
  const safe = Math.max(0, totalHandfuls);
  const totalCoins = Math.round(safe * 10);
  const coins = totalCoins % 10;
  const wholeHandfuls = Math.floor(totalCoins / 10);
  const { handfuls, bags, chests } = normalizeHandfuls(wholeHandfuls);
  return { chests, bags, handfuls, coins };
}

/** Convert denomination parts back to a total handful count. */
export function goldPartsToHandfuls(parts: {
  chests?: number;
  bags?: number;
  handfuls?: number;
  coins?: number;
}): number {
  return (
    (parts.coins ?? 0) * 0.1 +
    (parts.handfuls ?? 0) +
    (parts.bags ?? 0) * 10 +
    (parts.chests ?? 0) * 100
  );
}

/** Format a price (in handfuls) as a human-readable string. */
export function formatGoldAmount(handfuls: number): string {
  const { chests, bags, handfuls: h, coins } = handfulsToGoldParts(handfuls);
  const parts: string[] = [];
  if (chests > 0) parts.push(`${chests} chest${chests > 1 ? 's' : ''}`);
  if (bags > 0) parts.push(`${bags} bag${bags > 1 ? 's' : ''}`);
  if (h > 0) parts.push(`${h} handful${h > 1 ? 's' : ''}`);
  if (coins > 0) parts.push(`${coins} coin${coins > 1 ? 's' : ''}`);
  return parts.length > 0 ? parts.join(', ') : '0 handfuls';
}

type GoldDisplayDenomination = Gold['displayDenomination'];

function denomShort(denom: GoldDisplayDenomination): string {
  return GOLD_DENOM_META[denom].short;
}

function denomLabel(denom: GoldDisplayDenomination): string {
  return GOLD_DENOM_META[denom].label;
}

function displayTotalForDenom(
  coins: number,
  denom: GoldDisplayDenomination
): number {
  switch (denom) {
    case 'coins':
      return coins;
    case 'handfuls':
      return coins / 10;
    case 'bags':
      return coins / 100;
    case 'chests':
      return coins / 1000;
  }
}

function formatDisplayValue(
  value: number,
  denom: GoldDisplayDenomination
): string {
  const decimals =
    denom === 'coins' ? 0 : denom === 'handfuls' ? 1 : denom === 'bags' ? 2 : 3;
  return parseFloat(value.toFixed(decimals)).toString();
}

/** Value + denomination metadata for compact price badges. */
export function formatGoldDisplayParts(
  priceHandfuls: number,
  gold: Pick<Gold, 'displayDenomination' | 'showCoins'>
): {
  value: string;
  denom: GoldDisplayDenomination;
  label: string;
  short: string;
} {
  const denom = resolveGoldDisplayDenom(gold);
  const totalCoins = Math.round(Math.max(0, priceHandfuls) * 10);
  const value = displayTotalForDenom(totalCoins, denom);
  return {
    value: formatDisplayValue(value, denom),
    denom,
    label: denomLabel(denom),
    short: denomShort(denom),
  };
}
export function resolveGoldDisplayDenom(
  gold: Pick<Gold, 'displayDenomination' | 'showCoins'>
): GoldDisplayDenomination {
  const denom = gold.displayDenomination ?? 'handfuls';
  if (denom === 'coins' && !gold.showCoins) return 'handfuls';
  return denom;
}

/** Whether coin denomination is visible (character override, then campaign default). */
export function resolveGoldShowCoins(
  gold: Gold,
  campaignShowCoins?: boolean
): boolean {
  return gold.showCoins ?? campaignShowCoins ?? false;
}

/** Total coins for wealth display, omitting coin slots when showCoins is off. */
export function totalCoinsRespectingShowCoins(
  gold: Gold,
  showCoins?: boolean
): number {
  const show = showCoins ?? resolveGoldShowCoins(gold);
  return (
    (show ? (gold.coins ?? 0) : 0) +
    gold.handfuls * 10 +
    gold.bags * 100 +
    gold.chests * 1000
  );
}

/** Resolved prefs for price badges, shop labels, and worn-gear pickers. */
export function resolveGoldDisplayPrefs(
  gold: Gold,
  campaignShowCoins?: boolean
): Pick<Gold, 'displayDenomination' | 'showCoins'> {
  const showCoins = resolveGoldShowCoins(gold, campaignShowCoins);
  return {
    showCoins,
    displayDenomination: resolveGoldDisplayDenom({ ...gold, showCoins }),
  };
}

/** Hero total + handful breakdown for the gold vault studio. */
export function formatWealthHeroDisplay(
  gold: Gold,
  prefs: Pick<Gold, 'displayDenomination' | 'showCoins'>
): {
  value: string;
  label: string;
  denom: GoldDisplayDenomination;
  totalHandfuls: number;
  handfulSummary: string;
} {
  const showCoins = prefs.showCoins ?? false;
  const denom = resolveGoldDisplayDenom(prefs);
  const totalHandfuls = goldPartsToHandfuls({
    coins: showCoins ? (gold.coins ?? 0) : 0,
    handfuls: gold.handfuls,
    bags: gold.bags,
    chests: gold.chests,
  });
  const totalCoins = totalCoinsRespectingShowCoins(gold, showCoins);
  const displayTotal = displayTotalForDenom(totalCoins, denom);
  return {
    value: formatDisplayValue(displayTotal, denom),
    label: denomLabel(denom),
    denom,
    totalHandfuls,
    handfulSummary: formatGoldAmount(totalHandfuls),
  };
}

/** Compact label (e.g. `3 H`) in the user's gold display denomination. */
export function formatGoldInDisplayDenom(
  priceHandfuls: number,
  gold: Pick<Gold, 'displayDenomination' | 'showCoins'>
): string {
  const { value, short } = formatGoldDisplayParts(priceHandfuls, gold);
  return `${value} ${short}`;
}
