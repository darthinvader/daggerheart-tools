import {
  BookOpen,
  ChefHat,
  Dices,
  Lightbulb,
  Map,
  Package,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { toast } from 'sonner';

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BEAST_FEAST_ARMOR,
  BEAST_FEAST_MAGIC_WEAPONS,
  BEAST_FEAST_PRIMARY_WEAPONS,
  BEAST_INGREDIENT_TYPES,
  BLOOM_INGREDIENT_TYPES,
  BLOOM_ROLL_TABLE,
  COOKING_STEPS,
  DIFFICULTY_FLAVOR_GUIDANCE,
  FLAVOR_DICE_GUIDE,
  getBloomFlavorFromRoll,
  HP_TO_INGREDIENTS_MAP,
  INGREDIENT_PROPERTIES,
  MEAL_QUALITY_GUIDANCE,
  pickFromTable,
  rollD20,
  rollHopeDie,
} from '@/lib/beast-feast/cooking-rules';
import {
  ALL_INGREDIENT_TEMPLATES,
  type BeastIngredientData,
  createIngredientFromTemplate,
  FEATURED_INGREDIENTS,
  PLOVER_CAVE_BEASTS,
} from '@/lib/data/beast-feast/cooking-data';
import { getCampaignFrameTemplate } from '@/lib/data/campaign-frames';
import type { Ingredient } from '@/lib/schemas/beast-feast-cooking';
import { FLAVOR_DIE_MAP } from '@/lib/schemas/beast-feast-cooking';
import { CaveLayerBadge, FlavorBadge } from './beast-feast-ui';

interface BeastFeastRulebookProps {
  onAddIngredient?: (ingredient: Ingredient) => void | Promise<void>;
  saving?: boolean;
}

function TipBlock({
  title,
  children,
  variant = 'player',
}: {
  title: string;
  children: ReactNode;
  variant?: 'player' | 'gm';
}) {
  return (
    <div
      className={
        variant === 'gm'
          ? 'beast-feast-tip beast-feast-tip--gm rounded-lg border p-3'
          : 'beast-feast-tip beast-feast-tip--player rounded-lg border p-3'
      }
    >
      <div className="mb-1 flex items-center gap-2 text-sm font-medium">
        {variant === 'gm' ? (
          <Users className="size-4 text-amber-600" />
        ) : (
          <Lightbulb className="size-4 text-sky-600" />
        )}
        {title}
      </div>
      <div className="text-muted-foreground text-sm">{children}</div>
    </div>
  );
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

          <TabsContent value="guide" className="space-y-4">
            {frame?.playerPrinciples.map(p => (
              <TipBlock key={p.id} title={p.title} variant="player">
                {p.description}
              </TipBlock>
            ))}
            {frame?.gmPrinciples.map(p => (
              <TipBlock key={p.id} title={p.title} variant="gm">
                {p.description}
              </TipBlock>
            ))}
            {frame?.incitingIncident && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    {frame.incitingIncident.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-muted-foreground whitespace-pre-line">
                    {frame.incitingIncident.description}
                  </p>
                  <div>
                    <div className="mb-1 font-medium">Session hooks</div>
                    <ul className="text-muted-foreground list-inside list-disc space-y-1">
                      {frame.incitingIncident.hooks.map(hook => (
                        <li key={hook}>{hook}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="cooking" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ChefHat className="size-4" />
                  How to cook (step by step)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="list-inside list-decimal space-y-2 text-sm">
                  {COOKING_STEPS.map(step => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <div className="grid gap-3 md:grid-cols-2">
              {Object.entries(MEAL_QUALITY_GUIDANCE).map(([quality, g]) => (
                <Card key={quality}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">
                      {quality} ({g.label})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <TipBlock title="Player tip" variant="player">
                      {g.playerTip}
                    </TipBlock>
                    <TipBlock title="GM tip" variant="gm">
                      {g.gmTip}
                    </TipBlock>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Flavor dice</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Flavor</TableHead>
                      <TableHead>Die</TableHead>
                      <TableHead>Tip</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {FLAVOR_DICE_GUIDE.map(row => (
                      <TableRow key={row.flavor}>
                        <TableCell>{row.flavor}</TableCell>
                        <TableCell className="font-mono">{row.die}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {row.tip}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {frame?.mechanics
              .filter(m =>
                ['cooking-mechanic', 'cookbook-recipes'].includes(m.id)
              )
              .map(m => (
                <Card key={m.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{m.name}</CardTitle>
                    <CardDescription>{m.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                      {m.rules.map(rule => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>

          <TabsContent value="harvest" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Beast harvest by HP</CardTitle>
                <CardDescription>
                  After slaying a beast, harvest ingredients by its maximum HP.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>HP range</TableHead>
                      <TableHead>Ingredients</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {HP_TO_INGREDIENTS_MAP.filter(
                      (row, i, arr) =>
                        i === 0 ||
                        row.ingredientCount !== arr[i - 1]!.ingredientCount
                    ).map(row => (
                      <TableRow key={`${row.minHP}-${row.maxHP}`}>
                        <TableCell>
                          {row.maxHP === null
                            ? `${row.minHP}+`
                            : row.minHP === row.maxHP
                              ? String(row.minHP)
                              : `${row.minHP}–${row.maxHP}`}
                        </TableCell>
                        <TableCell>{row.ingredientCount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Bloom gathering</CardTitle>
                <CardDescription>
                  Roll your Hope Die (d12) when gathering wild blooms.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const roll = rollHopeDie();
                    const bloom = getBloomFlavorFromRoll(roll);
                    setHopeRoll({
                      roll,
                      flavor: bloom
                        ? `${bloom.flavor} (${FLAVOR_DIE_MAP[bloom.flavor]})`
                        : 'No bloom',
                    });
                  }}
                >
                  <Dices className="mr-1 size-4" />
                  Roll Hope Die
                </Button>
                {hopeRoll && (
                  <Badge variant="outline">
                    Rolled {hopeRoll.roll}: {hopeRoll.flavor}
                  </Badge>
                )}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Hope roll</TableHead>
                      <TableHead>Flavor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {BLOOM_ROLL_TABLE.map(row => (
                      <TableRow key={row.minRoll}>
                        <TableCell className="font-mono">
                          {row.minRoll}–{row.maxRoll}
                        </TableCell>
                        <TableCell>
                          {row.flavor} ({FLAVOR_DIE_MAP[row.flavor]})
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Difficulty → likely flavors
                </CardTitle>
                <CardDescription>
                  When improvising ingredients from adversary difficulty.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableBody>
                    {Object.entries(DIFFICULTY_FLAVOR_GUIDANCE).map(
                      ([difficulty, flavors]) => (
                        <TableRow key={difficulty}>
                          <TableCell className="font-medium capitalize">
                            {difficulty}
                          </TableCell>
                          <TableCell>{flavors.join(', ')}</TableCell>
                        </TableRow>
                      )
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {frame?.mechanics
              .filter(m =>
                ['bloom-gathering', 'featured-ingredients'].includes(m.id)
              )
              .map(m => (
                <Card key={m.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{m.name}</CardTitle>
                    <CardDescription>{m.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                      {m.rules.map(rule => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>

          <TabsContent value="tables" className="grid gap-4 lg:grid-cols-2">
            <RollTablePanel
              title="Beast ingredient type (d20)"
              description="Roll when harvesting a beast to name the cut or part."
              items={BEAST_INGREDIENT_TYPES}
              lastRoll={beastRoll?.roll ?? null}
              lastResult={beastRoll?.result ?? null}
              onRoll={() => {
                const roll = rollD20();
                setBeastRoll({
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
                setBloomTypeRoll({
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
                setPropertyRoll({
                  roll,
                  result: pickFromTable(INGREDIENT_PROPERTIES, roll),
                });
              }}
            />
          </TabsContent>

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
                      onHarvest={
                        onAddIngredient ? handleHarvestBeast : undefined
                      }
                      saving={saving}
                    />
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </TabsContent>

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

          <TabsContent value="equipment" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Swords className="size-4" />
                  Primary weapons
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Trait</TableHead>
                        <TableHead>Damage</TableHead>
                        <TableHead>Feature</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {BEAST_FEAST_PRIMARY_WEAPONS.map(w => (
                        <TableRow key={w.name}>
                          <TableCell>{w.name}</TableCell>
                          <TableCell>{w.trait}</TableCell>
                          <TableCell className="font-mono text-xs">
                            {w.damage}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-xs">
                            {w.feature ?? '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="size-4" />
                  Magic weapons
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-48">
                  <Table>
                    <TableBody>
                      {BEAST_FEAST_MAGIC_WEAPONS.map(w => (
                        <TableRow key={w.name}>
                          <TableCell>{w.name}</TableCell>
                          <TableCell>{w.trait}</TableCell>
                          <TableCell className="font-mono text-xs">
                            {w.damage}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Shield className="size-4" />
                  Armor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableBody>
                    {BEAST_FEAST_ARMOR.map(a => (
                      <TableRow key={a.name}>
                        <TableCell>{a.name}</TableCell>
                        <TableCell className="font-mono text-xs">
                          {a.baseScore} base
                        </TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {a.feature ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="world" className="space-y-4">
            {frame?.mechanics
              .filter(m => ['cave-layers', 'berrys-restaurants'].includes(m.id))
              .map(m => (
                <Card key={m.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      {m.id === 'cave-layers' ? (
                        <Map className="size-4" />
                      ) : (
                        <ScrollText className="size-4" />
                      )}
                      {m.name}
                    </CardTitle>
                    <CardDescription>{m.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                      {m.rules.map(rule => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}

            {frame?.distinctions && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Campaign distinctions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {frame.distinctions.map(d => (
                    <div key={d.id} className="rounded-md border p-2 text-sm">
                      <div className="font-medium">{d.title}</div>
                      <p className="text-muted-foreground">{d.description}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
