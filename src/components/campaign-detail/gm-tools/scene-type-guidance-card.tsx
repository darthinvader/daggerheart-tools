import { Theater } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function SceneTypeGuidanceCard() {
  const sceneTypes = [
    {
      type: 'Roleplay',
      description: 'Social encounters, exploration, downtime',
      tips: 'Use GM Moves softly. Let players drive. Advance story threads.',
      fearBudget: '0–1',
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      type: 'Action (Minor)',
      description: 'Brief skirmishes, chases, traps',
      tips: 'Quick encounters. 1–2 adversaries or a hazard. Resolve in ~15 min.',
      fearBudget: '1–3',
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      type: 'Action (Standard)',
      description: 'Typical combat encounters',
      tips: 'Mix adversary types. Use environment. Escalate with Fear.',
      fearBudget: '2–4',
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      type: 'Action (Major)',
      description: 'Boss fights, multi-wave battles',
      tips: 'Use countdown clocks. Introduce twists. Make terrain matter.',
      fearBudget: '4–8',
      color: 'text-orange-600 dark:text-orange-400',
    },
    {
      type: 'Action (Climactic)',
      description: 'Campaign-defining encounters',
      tips: 'All stops out. Multiple objectives. NPC allies may join. High stakes.',
      fearBudget: '6–12',
      color: 'text-red-600 dark:text-red-400',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Theater className="h-4 w-4 text-indigo-500" />
          Scene Type Guide
        </CardTitle>
        <CardDescription>
          Choose scene type to set stakes and Fear budget
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {sceneTypes.map(s => (
          <div key={s.type} className="bg-muted/50 rounded-md px-2 py-1.5">
            <div className="flex items-center justify-between">
              <p className={`text-xs font-bold ${s.color}`}>{s.type}</p>
              <span className="bg-background rounded px-1.5 py-0.5 text-[10px] font-medium">
                Fear: {s.fearBudget}
              </span>
            </div>
            <p className="text-muted-foreground text-[11px]">{s.description}</p>
            <p className="text-muted-foreground mt-0.5 text-[11px] italic">
              {s.tips}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
