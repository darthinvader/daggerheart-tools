import {
  ChefHat,
  Dices,
  Lightbulb,
  Map,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';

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
  BEAST_FEAST_ARMOR,
  BEAST_FEAST_MAGIC_WEAPONS,
  BEAST_FEAST_PRIMARY_WEAPONS,
  BLOOM_ROLL_TABLE,
  COOKING_STEPS,
  DIFFICULTY_FLAVOR_GUIDANCE,
  FLAVOR_DICE_GUIDE,
  getBloomFlavorFromRoll,
  HP_TO_INGREDIENTS_MAP,
  MEAL_QUALITY_GUIDANCE,
  rollHopeDie,
} from '@/lib/beast-feast/cooking-rules';
import type { getCampaignFrameTemplate } from '@/lib/data/campaign-frames';
import { FLAVOR_DIE_MAP } from '@/lib/schemas/beast-feast-cooking';

type CampaignFrame = ReturnType<typeof getCampaignFrameTemplate>;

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

export function GuideTabContent({ frame }: { frame: CampaignFrame }) {
  return (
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
  );
}

export function CookingTabContent({ frame }: { frame: CampaignFrame }) {
  return (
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
        .filter(m => ['cooking-mechanic', 'cookbook-recipes'].includes(m.id))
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
  );
}

export function HarvestTabContent({
  frame,
  hopeRoll,
  onHopeRoll,
}: {
  frame: CampaignFrame;
  hopeRoll: { roll: number; flavor: string } | null;
  onHopeRoll: (roll: { roll: number; flavor: string }) => void;
}) {
  return (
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
                  i === 0 || row.ingredientCount !== arr[i - 1]!.ingredientCount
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
              onHopeRoll({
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
        .filter(m => ['bloom-gathering', 'featured-ingredients'].includes(m.id))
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
  );
}

export function EquipmentTabContent() {
  return (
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
  );
}

export function WorldTabContent({ frame }: { frame: CampaignFrame }) {
  return (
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
            <CardTitle className="text-base">Campaign distinctions</CardTitle>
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
  );
}
