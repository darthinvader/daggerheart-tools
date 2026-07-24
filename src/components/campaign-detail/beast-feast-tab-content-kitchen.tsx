import {
  BookOpen,
  ChefHat,
  Package,
  Plus,
  User,
  UtensilsCrossed,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { TabsContent } from '@/components/ui/tabs';
import {
  FEATURED_INGREDIENTS,
  PLOVER_CAVE_INGREDIENTS,
} from '@/lib/data/beast-feast/cooking-data';
import type {
  BeastFeastRecipe,
  Ingredient,
  Meal,
} from '@/lib/schemas/beast-feast-cooking';
import type {
  CampaignPlayer,
  CharacterCookingState,
} from '@/lib/schemas/campaign';
import {
  CharacterCookingStatsCard,
  IngredientCard,
  RecipeCard,
} from './beast-feast-tab-content-sections';
import {
  BeastFeastPanel,
  FlavorBadge,
  QualityBadge,
} from './beast-feast/beast-feast-ui';

interface BeastFeastKitchenWorkspaceProps {
  saving: boolean;
  players: CampaignPlayer[];
  eligiblePlayers: CampaignPlayer[];
  ingredients: Ingredient[];
  recipes: BeastFeastRecipe[];
  meals: Meal[];
  totalMealsPrepared: number;
  partyTier: string;
  selectedCookId: string;
  selectedIngredients: string[];
  ingredientToAdd: string;
  setPartyTier: (value: string) => void;
  setSelectedCookId: (value: string) => void;
  setIngredientToAdd: (value: string) => void;
  toggleIngredientSelection: (ingredientId: string) => void;
  handleAddIngredient: () => Promise<void>;
  handleRemoveIngredient: (ingredientId: string) => Promise<void>;
  handleCookMeal: () => Promise<void>;
  getCharacterCookingStats: (
    characterId: string
  ) => CharacterCookingState | undefined;
}

export function BeastFeastKitchenWorkspace({
  saving,
  players,
  eligiblePlayers,
  ingredients,
  recipes,
  meals,
  totalMealsPrepared,
  partyTier,
  selectedCookId,
  selectedIngredients,
  ingredientToAdd,
  setPartyTier,
  setSelectedCookId,
  setIngredientToAdd,
  toggleIngredientSelection,
  handleAddIngredient,
  handleRemoveIngredient,
  handleCookMeal,
  getCharacterCookingStats,
}: BeastFeastKitchenWorkspaceProps) {
  const selectedIngredientObjects = ingredients.filter(ing =>
    selectedIngredients.includes(ing.id)
  );

  return (
    <TabsContent value="kitchen" className="mt-4 space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <BeastFeastPanel
          accent="pantry"
          title="Ingredient pantry"
          description="Click items to add them to the cook pot. Strip color shows primary flavor."
          icon={Package}
        >
          <div className="flex gap-2">
            <Select value={ingredientToAdd} onValueChange={setIngredientToAdd}>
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
                    onSelect={() => toggleIngredientSelection(ingredient.id)}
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
                  <div className="text-sm font-medium">Flavor Dice Pool:</div>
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
                  disabled={selectedIngredientObjects.length === 0 || saving}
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
            description={`${totalMealsPrepared} meals prepared in this campaign.`}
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
  );
}
