import { BookOpen, Loader2, UtensilsCrossed } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCampaign } from '@/features/campaigns/use-campaign-query';
import {
  buildMealDowntimeBenefits,
  findMatchingRecipes,
} from '@/lib/beast-feast/cooking-rules';
import {
  ALL_INGREDIENT_TEMPLATES,
  createIngredientFromTemplate,
  STARTER_RECIPES,
} from '@/lib/data/beast-feast/cooking-data';
import {
  type BeastFeastRecipe,
  calculateMealRating,
  type Meal,
} from '@/lib/schemas/beast-feast-cooking';
import { BeastFeastKitchenWorkspace } from './beast-feast-tab-content-kitchen';
import {
  buildFlavorDicePool,
  extractSpecialEffects,
} from './beast-feast-tab-content-sections';
import { BeastFeastRulebook } from './beast-feast/beast-feast-rulebook';
import { BeastFeastHero } from './beast-feast/beast-feast-ui';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import {
  type CookingResult,
  CookingResultDialog,
  findMatchedSets,
  generateMealName,
  getMealQuality,
  rollFlavorDice,
} from './cooking-result-dialog';
import { useBeastFeastState } from './use-beast-feast-state';

interface BeastFeastTabContentProps {
  campaignId: string;
}

export function BeastFeastTabContent({
  campaignId,
}: BeastFeastTabContentProps) {
  const { data: campaign } = useCampaign(campaignId);
  const players = campaign?.players ?? [];
  const eligiblePlayers = useMemo(
    () => players.filter(p => p.characterId && p.characterName),
    [players]
  );

  const {
    loading,
    saving,
    beastFeast,
    addIngredient,
    removeIngredient,
    addRecipe,
    addMeal,
    setIngredients,
    getCharacterCookingStats,
    incrementMealsContributed,
    addRecipeContribution,
  } = useBeastFeastState({ campaignId });

  const ingredients = beastFeast.ingredients;
  const recipes = beastFeast.recipes;
  const meals = beastFeast.meals;

  const starterSeeded = useRef(false);
  const [partyTier, setPartyTier] = useState('1');
  const [workspaceTab, setWorkspaceTab] = useState('kitchen');

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [ingredientToAdd, setIngredientToAdd] = useState<string>('');
  const [selectedCookId, setSelectedCookId] = useState<string>('');

  const [showCookingResult, setShowCookingResult] = useState(false);
  const [cookingResult, setCookingResult] = useState<CookingResult | null>(
    null
  );

  useEffect(() => {
    if (loading || recipes.length > 0 || starterSeeded.current) return;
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
  }, [loading, recipes.length, addRecipe]);

  const toggleIngredientSelection = useCallback((ingredientId: string) => {
    setSelectedIngredients(prev =>
      prev.includes(ingredientId)
        ? prev.filter(id => id !== ingredientId)
        : [...prev, ingredientId]
    );
  }, []);

  const handleAddIngredient = useCallback(async () => {
    if (!ingredientToAdd) return;

    const template = ALL_INGREDIENT_TEMPLATES.find(
      ing => ing.name === ingredientToAdd
    );
    if (!template) return;

    const newIngredient = createIngredientFromTemplate(template);

    try {
      await addIngredient(newIngredient);
      setIngredientToAdd('');
    } catch (error) {
      console.error(
        'Failed to add ingredient:',
        error instanceof Error ? error.message : error
      );
      toast.error('Failed to add ingredient. Please try again.');
    }
  }, [ingredientToAdd, addIngredient]);

  const handleRemoveIngredient = useCallback(
    async (ingredientId: string) => {
      try {
        await removeIngredient(ingredientId);
        setSelectedIngredients(prev => prev.filter(id => id !== ingredientId));
      } catch (error) {
        console.error(
          'Failed to remove ingredient:',
          error instanceof Error ? error.message : error
        );
        toast.error('Failed to remove ingredient. Please try again.');
      }
    },
    [removeIngredient]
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

  if (loading) {
    return (
      <CampaignStudioSection className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading Beast Feast data...</span>
            </div>
          </CardContent>
        </Card>
      </CampaignStudioSection>
    );
  }

  return (
    <CampaignStudioSection className="beast-feast-workspace space-y-5">
      {workspaceTab === 'kitchen' && (
        <BeastFeastHero
          saving={saving}
          ingredientCount={ingredients.length}
          recipeCount={recipes.length}
          mealCount={beastFeast.totalMealsPrepared}
        />
      )}

      <Tabs
        value={workspaceTab}
        onValueChange={setWorkspaceTab}
        className="beast-feast-workspace-tabs"
      >
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="kitchen" className="gap-2">
            <UtensilsCrossed className="size-4" />
            Kitchen
          </TabsTrigger>
          <TabsTrigger value="rulebook" className="gap-2">
            <BookOpen className="size-4" />
            Rulebook
          </TabsTrigger>
        </TabsList>

        <BeastFeastKitchenWorkspace
          saving={saving}
          players={players}
          eligiblePlayers={eligiblePlayers}
          ingredients={ingredients}
          recipes={recipes}
          meals={meals}
          totalMealsPrepared={beastFeast.totalMealsPrepared}
          partyTier={partyTier}
          selectedCookId={selectedCookId}
          selectedIngredients={selectedIngredients}
          ingredientToAdd={ingredientToAdd}
          setPartyTier={setPartyTier}
          setSelectedCookId={setSelectedCookId}
          setIngredientToAdd={setIngredientToAdd}
          toggleIngredientSelection={toggleIngredientSelection}
          handleAddIngredient={handleAddIngredient}
          handleRemoveIngredient={handleRemoveIngredient}
          handleCookMeal={handleCookMeal}
          getCharacterCookingStats={getCharacterCookingStats}
        />

        <TabsContent value="rulebook" className="mt-4">
          <BeastFeastRulebook
            saving={saving}
            onAddIngredient={async ing => {
              try {
                await addIngredient(ing);
              } catch (error) {
                console.error(
                  'Failed to add ingredient:',
                  error instanceof Error ? error.message : error
                );
                toast.error('Failed to add ingredient.');
              }
            }}
          />
        </TabsContent>
      </Tabs>

      <CookingResultDialog
        isOpen={showCookingResult}
        onClose={() => setShowCookingResult(false)}
        cookingResult={cookingResult}
        onSaveRecipe={handleSaveRecipe}
      />
    </CampaignStudioSection>
  );
}
