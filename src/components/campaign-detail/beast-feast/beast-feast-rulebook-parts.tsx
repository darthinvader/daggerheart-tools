import { Dices, Package, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TabsContent } from '@/components/ui/tabs';
import {
  BEAST_INGREDIENT_TYPES,
  BLOOM_INGREDIENT_TYPES,
  INGREDIENT_PROPERTIES,
  pickFromTable,
  rollD20,
} from '@/lib/beast-feast/cooking-rules';
import {
  type BeastIngredientData,
  createIngredientFromTemplate,
  FEATURED_INGREDIENTS,
  PLOVER_CAVE_BEASTS,
} from '@/lib/data/beast-feast/cooking-data';
import type { Ingredient } from '@/lib/schemas/beast-feast-cooking';
import { CaveLayerBadge, FlavorBadge } from './beast-feast-ui';

interface RollTableState {
  roll: number;
  result: string;
}

function RollTablePanel({
  title,
  description,
  items,
  onRoll,
  lastRoll,
  lastResult,
}: {
  title: string;
  description: string;
  items: readonly string[];
  onRoll: () => void;
  lastRoll: number | null;
  lastResult: string | null;
}) {
  return (
    <Card className="beast-feast-roll-panel bg-background/40 border-dashed shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={onRoll}>
            <Dices className="mr-1 size-4" />
            Roll d20
          </Button>
          {lastRoll !== null && (
            <Badge variant="outline">
              Rolled {lastRoll}: {lastResult}
            </Badge>
          )}
        </div>
        <ScrollArea className="h-48 rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">d20</TableHead>
                <TableHead>Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, i) => (
                <TableRow key={item}>
                  <TableCell className="font-mono">{i + 1}</TableCell>
                  <TableCell>{item}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function BeastHarvestRow({
  beast,
  onHarvest,
  saving,
}: {
  beast: BeastIngredientData;
  onHarvest?: (beast: BeastIngredientData) => void;
  saving?: boolean;
}) {
  return (
    <TableRow>
      <TableCell className="font-medium">{beast.beastName}</TableCell>
      <TableCell>{beast.maxHP}</TableCell>
      <TableCell>{beast.ingredientCount}</TableCell>
      <TableCell>
        <CaveLayerBadge layer={beast.caveLayer} />
      </TableCell>
      <TableCell className="text-muted-foreground text-xs">
        {beast.possibleIngredients.join(', ')}
      </TableCell>
      <TableCell>
        {beast.isFeatured && (
          <Badge variant="secondary" className="text-xs">
            Featured
          </Badge>
        )}
      </TableCell>
      <TableCell>
        {onHarvest && (
          <Button
            size="sm"
            variant="outline"
            disabled={saving}
            onClick={() => onHarvest(beast)}
          >
            <Package className="mr-1 size-3" />
            Harvest
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}

export function TablesTabContent({
  beastRoll,
  onBeastRoll,
  bloomTypeRoll,
  onBloomTypeRoll,
  propertyRoll,
  onPropertyRoll,
}: {
  beastRoll: RollTableState | null;
  onBeastRoll: (roll: RollTableState) => void;
  bloomTypeRoll: RollTableState | null;
  onBloomTypeRoll: (roll: RollTableState) => void;
  propertyRoll: RollTableState | null;
  onPropertyRoll: (roll: RollTableState) => void;
}) {
  return (
    <TabsContent value="tables" className="grid gap-4 lg:grid-cols-2">
      <RollTablePanel
        title="Beast ingredient type (d20)"
        description="Roll when harvesting a beast to name the cut or part."
        items={BEAST_INGREDIENT_TYPES}
        lastRoll={beastRoll?.roll ?? null}
        lastResult={beastRoll?.result ?? null}
        onRoll={() => {
          const roll = rollD20();
          onBeastRoll({
            roll,
            result: pickFromTable(BEAST_INGREDIENT_TYPES, roll),
          });
        }}
      />
      <RollTablePanel
        title="Bloom ingredient type (d20)"
        description="Roll when gathering blooms to name the plant part."
        items={BLOOM_INGREDIENT_TYPES}
        lastRoll={bloomTypeRoll?.roll ?? null}
        lastResult={bloomTypeRoll?.result ?? null}
        onRoll={() => {
          const roll = rollD20();
          onBloomTypeRoll({
            roll,
            result: pickFromTable(BLOOM_INGREDIENT_TYPES, roll),
          });
        }}
      />
      <RollTablePanel
        title="Ingredient property (d20)"
        description="Quirks, texture, and prep challenges — not mutations, but odd traits."
        items={INGREDIENT_PROPERTIES}
        lastRoll={propertyRoll?.roll ?? null}
        lastResult={propertyRoll?.result ?? null}
        onRoll={() => {
          const roll = rollD20();
          onPropertyRoll({
            roll,
            result: pickFromTable(INGREDIENT_PROPERTIES, roll),
          });
        }}
      />
    </TabsContent>
  );
}

export function BeastsTabContent({
  onHarvest,
  saving,
}: {
  onHarvest?: (beast: BeastIngredientData) => void;
  saving?: boolean;
}) {
  return (
    <TabsContent value="beasts">
      <ScrollArea className="h-[32rem] rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Beast</TableHead>
              <TableHead>HP</TableHead>
              <TableHead>#</TableHead>
              <TableHead>Layer</TableHead>
              <TableHead>Possible ingredients</TableHead>
              <TableHead />
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {PLOVER_CAVE_BEASTS.map(beast => (
              <BeastHarvestRow
                key={beast.beastName}
                beast={beast}
                onHarvest={onHarvest}
                saving={saving}
              />
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </TabsContent>
  );
}

export function FeaturedTabContent({
  onAddIngredient,
  saving,
}: {
  onAddIngredient?: (ingredient: Ingredient) => void | Promise<void>;
  saving?: boolean;
}) {
  return (
    <TabsContent value="featured" className="space-y-3">
      {FEATURED_INGREDIENTS.map(ing => (
        <Card key={ing.name}>
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <CardTitle className="text-base">{ing.name}</CardTitle>
              <Badge variant="secondary">{ing.quality}</Badge>
            </div>
            <CardDescription>{ing.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="text-muted-foreground">
              Source: {ing.sourceCreature} ({ing.sourceType})
            </div>
            <div className="flex flex-wrap gap-1">
              {ing.flavorProfiles.map((fp, i) => (
                <FlavorBadge
                  key={i}
                  flavor={fp.name}
                  strength={fp.strength}
                  compact
                />
              ))}
            </div>
            {ing.feature && (
              <div
                className={
                  ing.feature.isRisky
                    ? 'border-destructive/40 bg-destructive/10 rounded-md border p-2'
                    : 'rounded-md border border-purple-500/40 bg-purple-500/10 p-2'
                }
              >
                <div className="flex items-center gap-1 font-medium">
                  <Sparkles className="size-3" />
                  {ing.feature.name}
                  {ing.feature.isRisky && (
                    <Badge variant="destructive" className="ml-1 text-xs">
                      Risky
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  {ing.feature.description}
                </p>
              </div>
            )}
            {onAddIngredient && (
              <Button
                size="sm"
                variant="outline"
                disabled={saving}
                onClick={() =>
                  void onAddIngredient(createIngredientFromTemplate(ing))
                }
              >
                Add to inventory
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </TabsContent>
  );
}
