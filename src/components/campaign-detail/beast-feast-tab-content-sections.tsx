import { Package, Trash2, User } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type {
  BeastFeastRecipe,
  FlavorType,
  Ingredient,
} from '@/lib/schemas/beast-feast-cooking';
import { FLAVOR_DIE_MAP } from '@/lib/schemas/beast-feast-cooking';
import type { CharacterCookingState } from '@/lib/schemas/campaign';
import {
  FLAVOR_STRIPE_CLASSES,
  FlavorBadge,
} from './beast-feast/beast-feast-ui';
import type { FlavorDiceEntry } from './cooking-result-dialog';

interface IngredientCardProps {
  ingredient: Ingredient;
  onSelect?: () => void;
  onRemove?: () => void;
  isSelected?: boolean;
  showRemove?: boolean;
}

export function IngredientCard({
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

export function RecipeCard({ recipe }: RecipeCardProps) {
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

export function CharacterCookingStatsCard({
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

export function buildFlavorDicePool(
  ingredients: Ingredient[]
): FlavorDiceEntry[] {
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

export function extractSpecialEffects(ingredients: Ingredient[]) {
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
