import { describe, expect, it } from 'vitest';

import {
  buildMealDowntimeBenefits,
  findMatchingRecipes,
  pickFromTable,
} from '@/lib/beast-feast/cooking-rules';
import { BEAST_INGREDIENT_TYPES } from '@/lib/schemas/beast-feast-cooking';
import {
  doesMealMatchRecipe,
  getIngredientCountFromHP,
  getMealQualityFromRating,
  getTierTokensForRecipeMatch,
} from '@/lib/schemas/beast-feast-cooking';

describe('beast feast meal quality', () => {
  it('uses rulebook thresholds', () => {
    expect(getMealQualityFromRating(0)).toBe('Poor');
    expect(getMealQualityFromRating(3)).toBe('Poor');
    expect(getMealQualityFromRating(4)).toBe('Decent');
    expect(getMealQualityFromRating(8)).toBe('Decent');
    expect(getMealQualityFromRating(9)).toBe('Good');
    expect(getMealQualityFromRating(15)).toBe('Good');
    expect(getMealQualityFromRating(16)).toBe('Excellent');
  });
});

describe('beast harvest by HP', () => {
  it('maps HP to ingredient counts', () => {
    expect(getIngredientCountFromHP(3)).toBe(1);
    expect(getIngredientCountFromHP(4)).toBe(1);
    expect(getIngredientCountFromHP(5)).toBe(2);
    expect(getIngredientCountFromHP(10)).toBe(3);
    expect(getIngredientCountFromHP(12)).toBe(4);
  });
});

describe('cookbook recipe matching', () => {
  it('matches when meal includes all recipe flavors', () => {
    const recipeFlavors = [
      { name: 'Savory' as const, die: 'd12' as const, strength: 1 },
      { name: 'Bitter' as const, die: 'd8' as const, strength: 1 },
    ];
    const mealFlavors = [
      { name: 'Savory' as const, die: 'd12' as const, strength: 2 },
      { name: 'Sour' as const, die: 'd10' as const, strength: 1 },
      { name: 'Bitter' as const, die: 'd8' as const, strength: 1 },
    ];
    expect(doesMealMatchRecipe(mealFlavors, recipeFlavors)).toBe(true);
  });

  it('adds tier tokens for matching recipes', () => {
    const recipes = [
      {
        id: 'r1',
        name: 'Stew',
        description: '',
        ingredientTypes: [],
        flavorProfile: [
          { name: 'Savory' as const, die: 'd12' as const, strength: 1 },
        ],
        cookingMethod: '',
        notes: '',
        timesCooked: 1,
        bestMealRating: 0,
        createdBy: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    const matches = findMatchingRecipes(
      [{ name: 'Savory', die: 'd12', strength: 1 }],
      recipes,
      3
    );
    expect(matches).toHaveLength(1);
    expect(matches[0]?.tokens).toBe(3);
    expect(getTierTokensForRecipeMatch(0)).toBe(1);
    expect(getTierTokensForRecipeMatch(9)).toBe(4);
  });
});

describe('meal downtime benefits', () => {
  it('describes spendable rating', () => {
    const benefits = buildMealDowntimeBenefits(9, 'Good');
    expect(benefits.some(b => b.includes('9 Meal Rating'))).toBe(true);
  });
});

describe('d20 table pick', () => {
  it('maps roll 1 to first entry', () => {
    expect(pickFromTable(BEAST_INGREDIENT_TYPES, 1)).toBe('Feet');
    expect(pickFromTable(BEAST_INGREDIENT_TYPES, 20)).toBe('Secretion');
  });
});
