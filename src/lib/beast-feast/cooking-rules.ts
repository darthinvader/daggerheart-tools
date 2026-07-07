import type {
  BeastFeastRecipe,
  FlavorProfile,
  MealQuality,
} from '@/lib/schemas/beast-feast-cooking';
import {
  doesMealMatchRecipe,
  getTierTokensForRecipeMatch,
} from '@/lib/schemas/beast-feast-cooking';

export {
  BEAST_FEAST_ARMOR,
  BEAST_FEAST_MAGIC_WEAPONS,
  BEAST_FEAST_PRIMARY_WEAPONS,
  BEAST_INGREDIENT_TYPES,
  BLOOM_INGREDIENT_TYPES,
  BLOOM_ROLL_TABLE,
  DIFFICULTY_FLAVOR_GUIDANCE,
  EXAMPLE_INGREDIENTS,
  EXAMPLE_SPECIAL_INGREDIENTS,
  getBloomFlavorFromRoll,
  getIngredientCountFromHP,
  getMealQualityFromRating,
  getTierTokensForRecipeMatch,
  HP_TO_INGREDIENTS_MAP,
  INGREDIENT_PROPERTIES,
} from '@/lib/schemas/beast-feast-cooking';

export const FLAVOR_DICE_GUIDE: Array<{
  flavor: string;
  die: string;
  tip: string;
}> = [
  {
    flavor: 'Sweet',
    die: 'd4',
    tip: 'Common on easy beasts and low bloom rolls (1–2 on Hope).',
  },
  {
    flavor: 'Salty',
    die: 'd6',
    tip: 'Moderate adversaries and bloom rolls 3–4.',
  },
  {
    flavor: 'Bitter',
    die: 'd8',
    tip: 'Harder beasts, abyss blooms, and rolls 5–6.',
  },
  {
    flavor: 'Sour',
    die: 'd10',
    tip: 'Dangerous creatures and bloom rolls 7–8.',
  },
  {
    flavor: 'Savory',
    die: 'd12',
    tip: 'Legendary-tier ingredients and bloom rolls 9–10.',
  },
  {
    flavor: 'Weird',
    die: 'd20',
    tip: 'Solo features, odd blooms, and Hope rolls 11–12.',
  },
];

export const MEAL_QUALITY_GUIDANCE: Record<
  MealQuality,
  { label: string; playerTip: string; gmTip: string }
> = {
  Poor: {
    label: 'Rating 0–3',
    playerTip:
      'Few or no matches — the meal barely helps. Consider different flavor pairings or more dice from stronger ingredients.',
    gmTip:
      'Describe a bland or burnt dish. Downtime recovery is minimal; lean into comedy or a learning moment.',
  },
  Decent: {
    label: 'Rating 4–8',
    playerTip:
      'A workable camp meal. Spend your Meal Rating points to clear HP or Stress among diners.',
    gmTip:
      'Comfort food energy — enough to keep the party going without feeling like a feast.',
  },
  Good: {
    label: 'Rating 9–15',
    playerTip:
      'Strong flavor harmony. Pool points generously; featured ingredients may add bonuses on top.',
    gmTip:
      'Let smells fill the cave camp. NPCs may comment; rivals might smell cooking from afar.',
  },
  Excellent: {
    label: 'Rating 16+',
    playerTip:
      'A signature dish! Maximize downtime recovery and brag in Elmore when you return.',
    gmTip:
      'Make this memorable — a dish that could become a cookbook legend or Berry’s special.',
  },
};

export const COOKING_STEPS = [
  'Harvest ingredients from slain beasts (by HP) or gather blooms (Hope Die roll).',
  'Each ingredient contributes flavor dice (Sweet d4 through Weird d20) to the pool.',
  'During downtime, roll all flavor dice. Any value shown on 2+ dice is a matched set.',
  'Meal Rating = sum of matched values (not multiplied by how many dice matched).',
  'If the meal matches a cookbook recipe’s flavor profile, add tier tokens (1–4) you may spend instead of discarding dice.',
  'Distribute Meal Rating points among diners — each point clears 1 HP or 1 Stress (replaces standard downtime moves for this cook).',
  'Apply featured ingredient Features after resolving the meal.',
];

export function buildMealDowntimeBenefits(
  mealRating: number,
  quality: MealQuality
): string[] {
  const benefits: string[] = [];

  if (mealRating > 0) {
    benefits.push(
      `${mealRating} Meal Rating point${mealRating === 1 ? '' : 's'} to spend clearing HP or Stress`
    );
    benefits.push(
      'Replaces standard downtime HP / Stress / Hope moves for this cooking session'
    );
  } else {
    benefits.push('No matched dice — no Meal Rating points to spend');
  }

  benefits.push(
    `Quality: ${quality} (${MEAL_QUALITY_GUIDANCE[quality].label})`
  );

  return benefits;
}

export function findMatchingRecipes(
  mealFlavorProfiles: FlavorProfile[],
  recipes: BeastFeastRecipe[],
  partyTier: number
): { recipe: BeastFeastRecipe; tokens: number }[] {
  return recipes
    .filter(recipe =>
      doesMealMatchRecipe(mealFlavorProfiles, recipe.flavorProfile)
    )
    .map(recipe => ({
      recipe,
      tokens: getTierTokensForRecipeMatch(partyTier),
    }));
}

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function rollHopeDie(): number {
  return Math.floor(Math.random() * 12) + 1;
}

export function pickFromTable<T>(table: readonly T[], roll: number): T {
  const index = Math.min(table.length - 1, Math.max(0, roll - 1));
  return table[index]!;
}
