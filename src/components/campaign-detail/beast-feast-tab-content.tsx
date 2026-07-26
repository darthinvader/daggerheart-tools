import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useCampaign } from '@/features/campaigns/use-campaign-query';
import {
  ALL_INGREDIENT_TEMPLATES,
  createIngredientFromTemplate,
} from '@/lib/data/beast-feast/cooking-data';
import {
  BeastFeastLoadingCard,
  BeastFeastWorkspaceTabs,
} from './beast-feast-tab-content-parts';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import { CookingResultDialog } from './cooking-result-dialog';
import {
  useBeastFeastCooking,
  useStarterRecipeSeeding,
} from './use-beast-feast-cooking';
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
    setIngredients,
    getCharacterCookingStats,
    incrementMealsContributed,
    addRecipeContribution,
    addMeal,
  } = useBeastFeastState({ campaignId });

  const ingredients = beastFeast.ingredients;
  const recipes = beastFeast.recipes;
  const meals = beastFeast.meals;

  const [partyTier, setPartyTier] = useState('1');
  const [workspaceTab, setWorkspaceTab] = useState('kitchen');

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [ingredientToAdd, setIngredientToAdd] = useState<string>('');
  const [selectedCookId, setSelectedCookId] = useState<string>('');

  const {
    showCookingResult,
    setShowCookingResult,
    cookingResult,
    handleCookMeal,
    handleSaveRecipe,
  } = useBeastFeastCooking({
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
  });

  useStarterRecipeSeeding(loading, recipes.length, addRecipe);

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

  const handleRulebookAddIngredient = useCallback(
    async (ing: Parameters<typeof addIngredient>[0]) => {
      try {
        await addIngredient(ing);
      } catch (error) {
        console.error(
          'Failed to add ingredient:',
          error instanceof Error ? error.message : error
        );
        toast.error('Failed to add ingredient.');
      }
    },
    [addIngredient]
  );

  if (loading) {
    return (
      <CampaignStudioSection className="space-y-6">
        <BeastFeastLoadingCard />
      </CampaignStudioSection>
    );
  }

  return (
    <CampaignStudioSection className="beast-feast-workspace space-y-5">
      <BeastFeastWorkspaceTabs
        workspaceTab={workspaceTab}
        onTabChange={setWorkspaceTab}
        onRulebookAddIngredient={handleRulebookAddIngredient}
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

      <CookingResultDialog
        isOpen={showCookingResult}
        onClose={() => setShowCookingResult(false)}
        cookingResult={cookingResult}
        onSaveRecipe={handleSaveRecipe}
      />
    </CampaignStudioSection>
  );
}
