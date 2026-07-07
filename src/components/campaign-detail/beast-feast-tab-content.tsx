import {
  BookOpen,
  ChefHat,
  Loader2,
  Package,
  Plus,
  Trash2,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCampaign } from '@/features/campaigns/use-campaign-query';
import {
  buildMealDowntimeBenefits,
  findMatchingRecipes,
} from '@/lib/beast-feast/cooking-rules';
import {
  ALL_INGREDIENT_TEMPLATES,
  createIngredientFromTemplate,
  FEATURED_INGREDIENTS,
  PLOVER_CAVE_INGREDIENTS,
  STARTER_RECIPES,
} from '@/lib/data/beast-feast/cooking-data';
import type {
  BeastFeastRecipe,
  FlavorType,
  Ingredient,
  Meal,
} from '@/lib/schemas/beast-feast-cooking';
import { FLAVOR_DIE_MAP } from '@/lib/schemas/beast-feast-cooking';
import type { CharacterCookingState } from '@/lib/schemas/campaign';
import { BeastFeastRulebook } from './beast-feast/beast-feast-rulebook';
import {
  BeastFeastHero,
  BeastFeastPanel,
  FLAVOR_STRIPE_CLASSES,
  FlavorBadge,
  QualityBadge,
} from './beast-feast/beast-feast-ui';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import {
  calculateMealRating,
  type CookingResult,
  CookingResultDialog,
  findMatchedSets,
  type FlavorDiceEntry,
  generateMealName,
  getMealQuality,
  rollFlavorDice,
} from './cooking-result-dialog';
import { useBeastFeastState } from './use-beast-feast-state';

interface IngredientCardProps {
  ingredient: Ingredient;
  onSelect?: () => void;
  onRemove?: () => void;
  isSelected?: boolean;
  showRemove?: boolean;
}

function IngredientCard({
  ingredient,
  onSelect,
  onRemove,
  isSelected = false,
  showRemove = false,
}: IngredientCardProps) {
  const primaryFlavor = ingredient.flavorProfiles[0]?.name ?? 'Savory';

  return (
    <div
      role="button"
      tabIndex={0}
      className="beast-feast-ingredient-card relative"
      data-selected={isSelected}
      onClick={onSelect}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.();
        }
      }}
    >
      <div
        className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-full ${FLAVOR_STRIPE_CLASSES[primaryFlavor]}`}
        aria-hidden
      />
      <div className="mb-1 flex items-start justify-between gap-2 pl-1">
        <div className="font-medium">{ingredient.name}</div>
        <div className="flex items-center gap-1">
          <Badge variant="secondary" className="text-xs">
            {ingredient.quality}
          </Badge>
          {showRemove && onRemove && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={e => {
                e.stopPropagation();
                onRemove();
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
      <p className="text-muted-foreground mb-2 text-xs">
        {ingredient.description}
      </p>
      <div className="mb-1 text-xs">
        <span className="text-muted-foreground">Source:</span>{' '}
        {ingredient.sourceType === 'Beast'
          ? ingredient.sourceCreature
          : ingredient.sourceType}
      </div>
      <div className="flex flex-wrap gap-1">
        {ingredient.flavorProfiles.map((fp, i) => (
          <FlavorBadge key={i} flavor={fp.name} strength={fp.strength} />
        ))}
      </div>
    </div>
  );
}

interface RecipeCardProps {
  recipe: BeastFeastRecipe;
}

function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <div className="border-border/80 bg-background/40 hover:bg-muted/30 rounded-lg border p-3 transition-colors">
      <div className="mb-1 flex items-start justify-between">
        <div className="font-medium">{recipe.name}</div>
        <Badge variant="outline">{recipe.timesCooked}× cooked</Badge>
      </div>
      {recipe.description && (
        <p className="text-muted-foreground mb-2 text-xs">
          {recipe.description}
        </p>
      )}
      <div className="mb-2 flex flex-wrap gap-1">
        {recipe.flavorProfile.map((fp, i) => (
          <FlavorBadge key={i} flavor={fp.name} strength={fp.strength} />
        ))}
      </div>
      {recipe.bestMealRating > 0 && (
        <div className="text-muted-foreground text-xs">
          Best rating: {recipe.bestMealRating}
        </div>
      )}
    </div>
  );
}

interface CharacterCookingStatsCardProps {
  characterName: string;
  stats: CharacterCookingState | undefined;
  ingredientCount: number;
}

function CharacterCookingStatsCard({
  characterName,
  stats,
  ingredientCount,
}: CharacterCookingStatsCardProps) {
  const maxIngredients = stats?.maxIngredients ?? 6;
  const mealsContributed = stats?.mealsContributed ?? 0;
  const recipesDiscovered = stats?.recipesContributed?.length ?? 0;
  const capacityPercentage = Math.min(
    100,
    (ingredientCount / maxIngredients) * 100
  );

  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="flex items-center gap-2">
        <User className="text-muted-foreground h-4 w-4" />
        <span className="font-medium">{characterName}</span>
      </div>

      <div className="space-y-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1">
              <Package className="h-3 w-3" />
              Ingredient Capacity
            </span>
            <span className="text-muted-foreground">
              {ingredientCount} / {maxIngredients}
            </span>
          </div>
          <Progress value={capacityPercentage} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-muted/50 flex items-center justify-between rounded px-2 py-1">
            <span className="text-muted-foreground">Meals contributed:</span>
            <span className="font-medium">{mealsContributed}</span>
          </div>
          <div className="bg-muted/50 flex items-center justify-between rounded px-2 py-1">
            <span className="text-muted-foreground">Recipes discovered:</span>
            <span className="font-medium">{recipesDiscovered}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function buildFlavorDicePool(ingredients: Ingredient[]): FlavorDiceEntry[] {
  const flavorMap = new Map<FlavorType, number>();

  for (const ing of ingredients) {
    for (const fp of ing.flavorProfiles) {
      const current = flavorMap.get(fp.name) ?? 0;
      flavorMap.set(fp.name, current + fp.strength);
    }
  }

  return Array.from(flavorMap, ([flavorType, count]) => ({
    die: FLAVOR_DIE_MAP[flavorType],
    count,
    flavorType,
  }));
}

function extractSpecialEffects(ingredients: Ingredient[]) {
  return ingredients
    .filter(ing => ing.feature)
    .map(ing => {
      const feat = ing.feature!;
      return {
        name: feat.name,
        effect:
          'effect' in feat
            ? (feat as { effect: string }).effect
            : feat.description,
        ingredientName: ing.name,
        isRisky:
          'isRisky' in feat ? !!(feat as { isRisky?: boolean }).isRisky : false,
      };
    });
}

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

  const selectedIngredientObjects = ingredients.filter(ing =>
    selectedIngredients.includes(ing.id)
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

        <TabsContent value="kitchen" className="mt-4 space-y-5">
          <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <BeastFeastPanel
              accent="pantry"
              title="Ingredient pantry"
              description="Click items to add them to the cook pot. Strip color shows primary flavor."
              icon={Package}
            >
              <div className="flex gap-2">
                <Select
                  value={ingredientToAdd}
                  onValueChange={setIngredientToAdd}
                >
                  <SelectTrigger className="w-full min-w-0 flex-1">
                    <SelectValue placeholder="Add ingredient..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Cave ingredients</SelectLabel>
                      {PLOVER_CAVE_INGREDIENTS.map(ing => (
                        <SelectItem key={ing.name} value={ing.name}>
                          {ing.name} ({ing.quality})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>Featured (Leader / Solo)</SelectLabel>
                      {FEATURED_INGREDIENTS.map(ing => (
                        <SelectItem key={ing.name} value={ing.name}>
                          {ing.name} ({ing.quality})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleAddIngredient}
                  disabled={!ingredientToAdd || saving}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea className="h-[28rem]">
                <div className="space-y-2 pr-3">
                  {ingredients.length === 0 ? (
                    <div className="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center text-sm">
                      Pantry empty — add cave loot or harvest from the Rulebook
                      beast matrix.
                    </div>
                  ) : (
                    ingredients.map(ingredient => (
                      <IngredientCard
                        key={ingredient.id}
                        ingredient={ingredient}
                        isSelected={selectedIngredients.includes(ingredient.id)}
                        onSelect={() =>
                          toggleIngredientSelection(ingredient.id)
                        }
                        onRemove={() => handleRemoveIngredient(ingredient.id)}
                        showRemove
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </BeastFeastPanel>

            <div className="space-y-5">
              <BeastFeastPanel
                accent="cook"
                title="Cook a meal"
                description="Pick a chef, set party tier for cookbook tokens, then roll flavor dice."
                icon={UtensilsCrossed}
              >
                {players.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <User className="h-3 w-3" />
                        Chef
                      </div>
                      <Select
                        value={selectedCookId}
                        onValueChange={setSelectedCookId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select who's cooking..." />
                        </SelectTrigger>
                        <SelectContent>
                          {eligiblePlayers.map(player => (
                            <SelectItem
                              key={player.characterId}
                              value={player.characterId!}
                            >
                              {player.characterName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Party tier</div>
                      <Select value={partyTier} onValueChange={setPartyTier}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {['1', '2', '3', '4'].map(t => (
                            <SelectItem key={t} value={t}>
                              Tier {t} (cookbook tokens)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {players.length === 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Party tier</div>
                    <Select value={partyTier} onValueChange={setPartyTier}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['1', '2', '3', '4'].map(t => (
                          <SelectItem key={t} value={t}>
                            Tier {t} (cookbook tokens)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {selectedIngredientObjects.length === 0 ? (
                  <p className="text-muted-foreground py-4 text-center text-sm">
                    Select ingredients from the inventory to cook.
                  </p>
                ) : (
                  <>
                    <div className="space-y-2">
                      <div className="text-sm font-medium">
                        Selected ({selectedIngredientObjects.length}):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedIngredientObjects.map(ing => (
                          <Badge
                            key={ing.id}
                            variant="secondary"
                            className="cursor-pointer"
                            onClick={() => toggleIngredientSelection(ing.id)}
                          >
                            {ing.name} ×
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm font-medium">
                        Flavor Dice Pool:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedIngredientObjects.flatMap(ing =>
                          ing.flavorProfiles.map((fp, i) => (
                            <FlavorBadge
                              key={`${ing.id}-${i}`}
                              flavor={fp.name}
                              strength={fp.strength}
                            />
                          ))
                        )}
                      </div>
                    </div>

                    <Button
                      className="beast-feast-cook-cta w-full"
                      onClick={handleCookMeal}
                      disabled={
                        selectedIngredientObjects.length === 0 || saving
                      }
                    >
                      <ChefHat className="mr-2 h-4 w-4" />
                      Roll flavor dice & cook
                    </Button>
                  </>
                )}
              </BeastFeastPanel>

              <BeastFeastPanel
                accent="book"
                title="Party cookbook"
                description="Matching flavor profiles grant tier tokens on future cooks."
                icon={BookOpen}
              >
                <ScrollArea className="h-64">
                  <div className="space-y-2 pr-4">
                    {recipes.length === 0 ? (
                      <p className="text-muted-foreground py-8 text-center text-sm">
                        No recipes recorded yet. Cook meals to discover recipes!
                      </p>
                    ) : (
                      recipes.map(recipe => (
                        <RecipeCard key={recipe.id} recipe={recipe} />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </BeastFeastPanel>

              <BeastFeastPanel
                title="Recent meals"
                description={`${beastFeast.totalMealsPrepared} meals prepared in this campaign.`}
                icon={ChefHat}
              >
                <ScrollArea className="h-40">
                  <div className="space-y-2 pr-4">
                    {meals.length === 0 ? (
                      <p className="text-muted-foreground py-4 text-center text-sm">
                        No meals logged yet.
                      </p>
                    ) : (
                      [...meals]
                        .reverse()
                        .slice(0, 8)
                        .map(meal => (
                          <div
                            key={meal.id}
                            className="border-border/80 bg-background/40 rounded-lg border p-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium">{meal.name}</span>
                              <QualityBadge quality={meal.quality} />
                            </div>
                            <div className="text-muted-foreground text-xs">
                              Rating {meal.mealRating} ·{' '}
                              {meal.ingredientNames.join(', ')}
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </ScrollArea>
              </BeastFeastPanel>

              {eligiblePlayers.length > 0 && (
                <BeastFeastPanel
                  title="Chef stats"
                  description="Meals contributed and cookbook discoveries per character."
                  icon={User}
                >
                  <div className="space-y-3">
                    {eligiblePlayers.map(player => (
                      <CharacterCookingStatsCard
                        key={player.characterId}
                        characterName={player.characterName!}
                        stats={getCharacterCookingStats(player.characterId!)}
                        ingredientCount={ingredients.length}
                      />
                    ))}
                  </div>
                </BeastFeastPanel>
              )}
            </div>
          </div>
        </TabsContent>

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
