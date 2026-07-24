import { BookOpen } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ALL_INGREDIENT_TEMPLATES,
  type BeastIngredientData,
  createIngredientFromTemplate,
} from '@/lib/data/beast-feast/cooking-data';
import { getCampaignFrameTemplate } from '@/lib/data/campaign-frames';
import type { Ingredient } from '@/lib/schemas/beast-feast-cooking';
import {
  BeastsTabContent,
  FeaturedTabContent,
  TablesTabContent,
} from './beast-feast-rulebook-parts';
import {
  CookingTabContent,
  EquipmentTabContent,
  GuideTabContent,
  HarvestTabContent,
  WorldTabContent,
} from './beast-feast-rulebook-sections';

interface BeastFeastRulebookProps {
  onAddIngredient?: (ingredient: Ingredient) => void | Promise<void>;
  saving?: boolean;
}

export function BeastFeastRulebook({
  onAddIngredient,
  saving,
}: BeastFeastRulebookProps) {
  const frame = useMemo(() => getCampaignFrameTemplate('beast-feast'), []);

  const [beastRoll, setBeastRoll] = useState<{
    roll: number;
    result: string;
  } | null>(null);
  const [bloomTypeRoll, setBloomTypeRoll] = useState<{
    roll: number;
    result: string;
  } | null>(null);
  const [propertyRoll, setPropertyRoll] = useState<{
    roll: number;
    result: string;
  } | null>(null);
  const [hopeRoll, setHopeRoll] = useState<{
    roll: number;
    flavor: string;
  } | null>(null);

  const handleHarvestBeast = async (beast: BeastIngredientData) => {
    if (!onAddIngredient) return;

    const templates = beast.possibleIngredients
      .map(
        name => ALL_INGREDIENT_TEMPLATES.find(i => i.name === name) ?? undefined
      )
      .filter((t): t is (typeof ALL_INGREDIENT_TEMPLATES)[number] => !!t);

    if (templates.length === 0) {
      toast.message('No predefined template — add manually from inventory');
      return;
    }

    const count = Math.min(beast.ingredientCount, templates.length);
    for (let i = 0; i < count; i++) {
      const template = templates[i % templates.length]!;
      await onAddIngredient(createIngredientFromTemplate(template));
    }
    toast.success(`Harvested ${count} ingredient(s) from ${beast.beastName}`);
  };

  return (
    <div className="beast-feast-rulebook-shell">
      <div className="border-border/60 border-b px-4 py-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <BookOpen className="size-5 text-orange-500" />
          Beast Feast Rulebook
        </h2>
        <p className="text-muted-foreground mt-1 max-w-3xl text-sm">
          Full reference for GMs and players — cooking, harvesting, roll tables,
          cave layers, and equipment from the campaign frame.
        </p>
      </div>
      <div className="p-4">
        <Tabs defaultValue="guide" className="w-full">
          <TabsList className="mb-4 flex h-auto flex-wrap gap-1">
            <TabsTrigger value="guide">Guide</TabsTrigger>
            <TabsTrigger value="cooking">Cooking</TabsTrigger>
            <TabsTrigger value="harvest">Harvest</TabsTrigger>
            <TabsTrigger value="tables">d20 Tables</TabsTrigger>
            <TabsTrigger value="beasts">Beast Matrix</TabsTrigger>
            <TabsTrigger value="featured">Featured</TabsTrigger>
            <TabsTrigger value="equipment">Equipment</TabsTrigger>
            <TabsTrigger value="world">Caves & Berry&apos;s</TabsTrigger>
          </TabsList>

          <GuideTabContent frame={frame} />
          <CookingTabContent frame={frame} />
          <HarvestTabContent
            frame={frame}
            hopeRoll={hopeRoll}
            onHopeRoll={setHopeRoll}
          />
          <TablesTabContent
            beastRoll={beastRoll}
            onBeastRoll={setBeastRoll}
            bloomTypeRoll={bloomTypeRoll}
            onBloomTypeRoll={setBloomTypeRoll}
            propertyRoll={propertyRoll}
            onPropertyRoll={setPropertyRoll}
          />
          <BeastsTabContent
            onHarvest={onAddIngredient ? handleHarvestBeast : undefined}
            saving={saving}
          />
          <FeaturedTabContent
            onAddIngredient={onAddIngredient}
            saving={saving}
          />
          <EquipmentTabContent />
          <WorldTabContent frame={frame} />
        </Tabs>
      </div>
    </div>
  );
}
