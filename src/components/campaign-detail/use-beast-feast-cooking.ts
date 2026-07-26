import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  buildMealDowntimeBenefits,
  findMatchingRecipes,
} from '@/lib/beast-feast/cooking-rules';
import { STARTER_RECIPES } from '@/lib/data/beast-feast/cooking-data';
import {
  type BeastFeastRecipe,
  calculateMealRating,
  type Ingredient,
  type Meal,
} from '@/lib/schemas/beast-feast-cooking';
import type { CampaignPlayer } from '@/lib/schemas/campaign';

import {
  buildFlavorDicePool,
  extractSpecialEffects,
} from './beast-feast-tab-content-sections';
import {
  type CookingResult,
  findMatchedSets,
  generateMealName,
  getMealQuality,
  rollFlavorDice,
} from './cooking-result-dialog';

export function useStarterRecipeSeeding(
  loading: boolean,
  recipeCount: number,
  addRecipe: (recipe: BeastFeastRecipe) => Promise<void>
) {
  const starterSeeded = useRef(false);

  useEffect(() => {
    if (loading || recipeCount > 0 || starterSeeded.current) return;
    starterSeeded.current = true;

    void (async () => {
      try {
        for (const template of STARTER_RECIPES) {
          const now = new Date().toISOString();
          await addRecipe({
            ...template,
            id: `recipe-starter-${template.name.toLowerCase().replace(/\s+/g, '-')}`,
            createdAt: now,
            updatedAt: now,
          });
        }
      } catch (error) {
        console.error(
          'Failed to seed starter recipes:',
          error instanceof Error ? error.message : error
        );
      }
    })();
  }, [loading, recipeCount, addRecipe]);
}

interface UseBeastFeastCookingParams {
  ingredients: Ingredient[];
  recipes: BeastFeastRecipe[];
  partyTier: string;
  selectedCookId: string;
  players: CampaignPlayer[];
  selectedIngredients: string[];
  setSelectedIngredients: React.Dispatch<React.SetStateAction<string[]>>;
  setIngredients: (ingredients: Ingredient[]) => Promise<void>;
  addMeal: (meal: Meal) => Promise<void>;
  addRecipe: (recipe: BeastFeastRecipe) => Promise<void>;
  addRecipeContribution: (
    characterId: string,
    recipeId: string,
    characterName?: string
  ) => Promise<void>;
  incrementMealsContributed: (
    characterId: string,
    characterName?: string
  ) => Promise<void>;
}

export function useBeastFeastCooking({
  ingredients,
  recipes,
  partyTier,
  selectedCookId,
  players,
  selectedIngredients,
  setSelectedIngredients,
  setIngredients,
  addMeal,
  addRecipe,
  addRecipeContribution,
  incrementMealsContributed,
}: UseBeastFeastCookingParams) {
  const [showCookingResult, setShowCookingResult] = useState(false);
  const [cookingResult, setCookingResult] = useState<CookingResult | null>(
    null
  );

  const handleCookMeal = useCallback(async () => {
    if (selectedIngredients.length === 0) return;

    const selectedObjects = ingredients.filter(ing =>
      selectedIngredients.includes(ing.id)
    );

    const flavorDicePool = buildFlavorDicePool(selectedObjects);
    const rollResults = rollFlavorDice(flavorDicePool);
    const matchedSets = findMatchedSets(rollResults);
    const mealRating = calculateMealRating(matchedSets);
    const quality = getMealQuality(mealRating);
    const specialEffects = extractSpecialEffects(selectedObjects);

    const mealFlavorProfiles = flavorDicePool.map(entry => ({
      name: entry.flavorType,
      die: entry.die,
      strength: entry.count,
    }));
    const tier = Number.parseInt(partyTier, 10) || 1;
    const recipeMatches = findMatchingRecipes(
      mealFlavorProfiles,
      recipes,
      tier
    );
    const recipeMatchTokens = recipeMatches.reduce(
      (sum, m) => sum + m.tokens,
      0
    );
    const matchedRecipeNames = recipeMatches.map(m => m.recipe.name);
    const temporaryBenefits = buildMealDowntimeBenefits(mealRating, quality);
    if (recipeMatchTokens > 0) {
      temporaryBenefits.push(
        `Cookbook bonus: ${recipeMatchTokens} tier token${recipeMatchTokens === 1 ? '' : 's'} (discard instead of dice on future cooks)`
      );
    }

    const ingredientNames = selectedObjects.map(ing => ing.name);
    const result: CookingResult = {
      mealName: generateMealName(ingredientNames),
      ingredientNames,
      flavorDicePool,
      rollResults,
      matchedSets,
      mealRating,
      quality,
      specialEffects,
      temporaryBenefits,
      recipeMatchTokens,
      matchedRecipeNames,
    };

    setCookingResult(result);
    setShowCookingResult(true);

    try {
      const remainingIngredients = ingredients.filter(
        ing => !selectedIngredients.includes(ing.id)
      );
      await setIngredients(remainingIngredients);
      setSelectedIngredients([]);

      const meal: Meal = {
        id: `meal-${Date.now()}`,
        name: result.mealName,
        description: '',
        ingredients: [...selectedIngredients],
        ingredientNames,
        flavorDice: flavorDicePool.map(entry => ({
          die: entry.die,
          count: entry.count,
          source: '',
        })),
        rollResults: rollResults.map(r => r.value),
        matchedSets: matchedSets.map(set => ({
          value: set.value,
          diceCount: set.diceCount,
          totalValue: set.value,
        })),
        mealRating,
        quality,
        temporaryBenefits,
        specialEffects: specialEffects.map(effect => ({
          name: effect.name,
          effect: effect.effect,
        })),
        notes:
          matchedRecipeNames.length > 0
            ? `Matched recipes: ${matchedRecipeNames.join(', ')}`
            : '',
        createdAt: new Date().toISOString(),
      };
      await addMeal(meal);

      if (selectedCookId) {
        const selectedPlayer = players.find(
          p => p.characterId === selectedCookId
        );
        await incrementMealsContributed(
          selectedCookId,
          selectedPlayer?.characterName
        );
      }
    } catch (error) {
      console.error(
        'Failed to save cooking state:',
        error instanceof Error ? error.message : error
      );
      toast.error('Failed to save cooking result. Please try again.');
    }
  }, [
    selectedIngredients,
    ingredients,
    setIngredients,
    addMeal,
    recipes,
    partyTier,
    selectedCookId,
    players,
    setSelectedIngredients,
    incrementMealsContributed,
  ]);

  const handleSaveRecipe = useCallback(
    async (mealName: string) => {
      if (!cookingResult) return;

      const selectedPlayer = players.find(
        p => p.characterId === selectedCookId
      );
      const createdByName = selectedPlayer?.characterName ?? '';

      const recipeId = `recipe-${Date.now()}`;
      const newRecipe: BeastFeastRecipe = {
        id: recipeId,
        name: mealName,
        description: `A dish made from ${cookingResult.ingredientNames.join(', ')}.`,
        ingredientTypes: cookingResult.ingredientNames,
        flavorProfile: cookingResult.flavorDicePool.map(entry => ({
          name: entry.flavorType,
          die: entry.die,
          strength: entry.count,
        })),
        cookingMethod: '',
        notes: '',
        timesCooked: 1,
        bestMealRating: cookingResult.mealRating,
        createdBy: createdByName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      try {
        await addRecipe(newRecipe);

        if (selectedCookId) {
          await addRecipeContribution(selectedCookId, recipeId, createdByName);
        }
        toast.success('Recipe saved to cookbook!');
      } catch (error) {
        console.error(
          'Failed to save recipe:',
          error instanceof Error ? error.message : error
        );
        toast.error('Failed to save recipe. Please try again.');
      }
    },
    [cookingResult, addRecipe, selectedCookId, players, addRecipeContribution]
  );

  return {
    showCookingResult,
    setShowCookingResult,
    cookingResult,
    handleCookMeal,
    handleSaveRecipe,
  };
}
