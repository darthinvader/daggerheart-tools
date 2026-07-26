import { BookOpen, Loader2, UtensilsCrossed } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { BeastFeastKitchenWorkspace } from './beast-feast-tab-content-kitchen';
import { BeastFeastRulebook } from './beast-feast/beast-feast-rulebook';
import { BeastFeastHero } from './beast-feast/beast-feast-ui';

export function BeastFeastLoadingCard() {
  return (
    <Card>
      <CardContent className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading Beast Feast data...</span>
        </div>
      </CardContent>
    </Card>
  );
}

type KitchenWorkspaceProps = ComponentProps<typeof BeastFeastKitchenWorkspace>;

type RulebookProps = ComponentProps<typeof BeastFeastRulebook>;

interface BeastFeastWorkspaceTabsProps extends KitchenWorkspaceProps {
  workspaceTab: string;
  onTabChange: (tab: string) => void;
  onRulebookAddIngredient: RulebookProps['onAddIngredient'];
}

export function BeastFeastWorkspaceTabs({
  workspaceTab,
  onTabChange,
  onRulebookAddIngredient,
  ...kitchenProps
}: BeastFeastWorkspaceTabsProps) {
  return (
    <>
      {workspaceTab === 'kitchen' && (
        <BeastFeastHero
          saving={kitchenProps.saving}
          ingredientCount={kitchenProps.ingredients.length}
          recipeCount={kitchenProps.recipes.length}
          mealCount={kitchenProps.totalMealsPrepared}
        />
      )}

      <Tabs
        value={workspaceTab}
        onValueChange={onTabChange}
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

        <BeastFeastKitchenWorkspace {...kitchenProps} />

        <TabsContent value="rulebook" className="mt-4">
          <BeastFeastRulebook
            saving={kitchenProps.saving}
            onAddIngredient={onRulebookAddIngredient}
          />
        </TabsContent>
      </Tabs>
    </>
  );
}
