import { ChevronDown, Shield } from 'lucide-react';
import { useState } from 'react';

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

export function AdversaryTiersCard() {
  const [open, setOpen] = useState(false);
  const tiers = [
    {
      tier: 'Tier 1 (Minion)',
      hp: '1–6',
      damage: 'd4–d6',
      difficulty: '10–12',
      evasion: '8–10',
      color: 'text-green-600 dark:text-green-400',
    },
    {
      tier: 'Tier 2 (Standard)',
      hp: '6–15',
      damage: 'd6–d10',
      difficulty: '12–15',
      evasion: '10–13',
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      tier: 'Tier 3 (Elite)',
      hp: '15–30',
      damage: 'd10–d12',
      difficulty: '15–18',
      evasion: '12–16',
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      tier: 'Tier 4 (Boss)',
      hp: '30–60',
      damage: 'd12–d20',
      difficulty: '18–22',
      evasion: '15–20',
      color: 'text-red-600 dark:text-red-400',
    },
  ];

  return (
    <Card>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer">
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-orange-500" />
              Adversary Tiers
              <ChevronDown
                className={`ml-auto h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
              />
            </CardTitle>
            <CardDescription>
              Quick reference for building encounters
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-1.5">
            {tiers.map(t => (
              <div key={t.tier} className="bg-muted/50 rounded-md px-2 py-1.5">
                <p className={`text-xs font-bold ${t.color}`}>{t.tier}</p>
                <div className="text-muted-foreground grid grid-cols-2 gap-x-3 text-[11px]">
                  <span>HP: {t.hp}</span>
                  <span>Damage: {t.damage}</span>
                  <span>Difficulty: {t.difficulty}</span>
                  <span>Evasion: {t.evasion}</span>
                </div>
              </div>
            ))}
            <div className="bg-muted/50 rounded-md px-2 py-1.5">
              <p className="text-muted-foreground text-[11px]">
                <span className="font-semibold">Damage Thresholds:</span> Minor{' '}
                {'<'}5 · Major 5–9 · Severe 10+
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
