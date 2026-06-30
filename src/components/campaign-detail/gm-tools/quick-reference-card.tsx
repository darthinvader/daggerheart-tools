import { Link } from '@tanstack/react-router';
import { ChevronDown, ExternalLink, HelpCircle } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';

export function QuickReferenceCard() {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer">
            <CardTitle className="flex items-center gap-2 text-base">
              <HelpCircle className="h-4 w-4 text-blue-500" />
              Quick Reference
              <ChevronDown
                className={`ml-auto h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
              />
            </CardTitle>
            <CardDescription>
              Common Daggerheart rules at a glance
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Fear/Hope Dice</p>
                <p className="text-muted-foreground text-xs">
                  Higher Fear = GM makes a Fear move. Higher Hope = Player
                  succeeds with Hope.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Stress</p>
                <p className="text-muted-foreground text-xs">
                  Clear 1 Stress per Short Rest. Clear all on Long Rest.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Armor Slots</p>
                <p className="text-muted-foreground text-xs">
                  Mark when hit to reduce damage. Clear on rest.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Death&apos;s Door</p>
                <p className="text-muted-foreground text-xs">
                  At 0 HP, you&apos;re dying. Roll with Death each turn.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Action Tokens</p>
                <p className="text-muted-foreground text-xs">
                  Tokens move between GM and Players. Spend to act, then pass
                  token to the other side.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Short Rest</p>
                <p className="text-muted-foreground text-xs">
                  Clear 1 Stress, unmark armor slots, spend Hope to heal. Takes
                  ~1 hour in fiction.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Long Rest</p>
                <p className="text-muted-foreground text-xs">
                  Clear all Stress, full heal, reset all resources. Requires
                  safe haven.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">GM Fear Moves</p>
                <p className="text-muted-foreground text-xs">
                  Deal damage, introduce a complication, reveal an unwelcome
                  truth, take away something, show a sign of threat, or put
                  someone in a spot.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Gaining Hope</p>
                <p className="text-muted-foreground text-xs">
                  Players gain Hope on a roll with Hope (Duality Die &gt; Fear
                  Die). Hope is shared among the party. Starting Hope = 2 per
                  player.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Spending Hope</p>
                <p className="text-muted-foreground text-xs">
                  1 Hope: +1d6 to your roll · 2 Hope: Assist another player ·
                  Use a Hope ability from your class · Activate a card&apos;s
                  Hope feature
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Spending Fear</p>
                <p className="text-muted-foreground text-xs">
                  Spend 1 Fear to: interrupt players, make an extra move, use a
                  Fear Feature, add an adversary&apos;s Experience to a roll.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Fear Budget by Scene</p>
                <p className="text-muted-foreground text-xs">
                  Incidental: 0–1 · Minor: 1–3 · Standard: 2–4 · Major: 4–8 ·
                  Climactic: 6–12
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Difficulty Benchmarks</p>
                <p className="text-muted-foreground text-xs">
                  Easy: 5 · Moderate: 10 · Hard: 15 · Very Hard: 20 · Near
                  Impossible: 25 · Legendary: 30
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Downtime Moves</p>
                <p className="text-muted-foreground text-xs">
                  Tend to Wounds (clear 1d4+Tier HP) · Clear Stress (1d4+Tier) ·
                  Craft · Research · Train · Socialize · Explore
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Countdowns</p>
                <p className="text-muted-foreground text-xs">
                  Standard: tick down 1 per action roll. Dynamic: varies by roll
                  outcome (Crit: 3, Hope: 2, Fear: 1, Fail: 0).
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Gold & Costs</p>
                <p className="text-muted-foreground text-xs">
                  Handful = small items, meals · Bag = mounts, fine goods ·
                  Chest = rare equipment. Tier 1 gear: 1–5 Handfuls · Tier 2:
                  1–2 Bags · Tier 3: 5–10 Bags · Tier 4: 1–2 Chests
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Falling Damage</p>
                <p className="text-muted-foreground text-xs">
                  Very Close: 1d10+3 · Close: 1d20+5 · Far/Very Far: 1d100+15 or
                  death
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Armor Mechanics</p>
                <p className="text-muted-foreground text-xs">
                  Before taking damage, mark armor slots to reduce damage by the
                  armor&apos;s value. Once all slots are marked, armor
                  can&apos;t reduce damage until a rest. Armor resets on Short
                  Rest.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Damage Types</p>
                <p className="text-muted-foreground text-xs">
                  Physical (phy) — weapons, claws, falls · Magic (mag) — spells,
                  enchantments · Stress — emotional/mental harm, marks Stress
                  instead of HP
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Death &amp; Dying</p>
                <p className="text-muted-foreground text-xs">
                  At 0 HP → roll Death Move. Results: Rally (heal &amp; return),
                  Crawl (survive at 1 HP, disadvantage), or Die (player
                  describes final moment).
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Range Bands</p>
                <p className="text-muted-foreground text-xs">
                  Melee — within arm&apos;s reach · Very Close — same room/area
                  · Close — nearby, a short dash · Far — across a field, needs
                  effort · Very Far — distant, requires travel
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Movement</p>
                <p className="text-muted-foreground text-xs">
                  On your turn, move within Close range for free. Moving to Far
                  costs an action or Sprint (mark Stress). Very Far typically
                  requires multiple turns.
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Starting Combat</p>
                <p className="text-muted-foreground text-xs">
                  1. Set Fear to 0 · 2. Place Action Tokens (1 per PC) · 3. Set
                  the scene & range bands · 4. GM describes the threat · 5.
                  Players act first (spend tokens) · 6. When all tokens spent →
                  GM Turn
                </p>
              </div>
              <div className="bg-muted/50 rounded-md p-2">
                <p className="text-xs font-semibold">Ending Combat</p>
                <p className="text-muted-foreground text-xs">
                  Combat ends when: all adversaries defeated, GM calls it
                  (narratively), or the party flees. Fear resets to 0. Players
                  keep their Hope.
                </p>
              </div>
            </div>
            <Separator />
            <div className="space-y-1">
              <p className="text-xs font-semibold">Reference Links</p>
              <div className="flex flex-wrap gap-1">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/references/gm-moves">
                    <ExternalLink className="h-3 w-3" />
                    GM Moves
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/references/adversaries">
                    <ExternalLink className="h-3 w-3" />
                    Adversaries
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/references/environments">
                    <ExternalLink className="h-3 w-3" />
                    Environments
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/references/equipment">
                    <ExternalLink className="h-3 w-3" />
                    Equipment
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/references/domain-cards">
                    <ExternalLink className="h-3 w-3" />
                    Domain Cards
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
