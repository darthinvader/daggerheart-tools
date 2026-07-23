import { AlertTriangle } from 'lucide-react';

import { GmToolCard } from './gm-tool-card';

export function ConditionsReferenceCard() {
  const conditions = [
    {
      name: 'Frightened',
      effect: 'Disadvantage on rolls against source of fear',
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      name: 'Restrained',
      effect: 'Cannot move; attacks against have advantage',
      color: 'text-red-600 dark:text-red-400',
    },
    {
      name: 'Vulnerable',
      effect: 'Attacks against deal +1d6 damage',
      color: 'text-orange-600 dark:text-orange-400',
    },
    {
      name: 'Slowed',
      effect: 'Can only move within Close range on your turn',
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      name: 'Weakened',
      effect: 'Disadvantage on attack rolls',
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      name: 'Hidden',
      effect: 'Cannot be targeted; attack from hidden has advantage',
      color: 'text-green-600 dark:text-green-400',
    },
    {
      name: 'Prone',
      effect: 'Disadvantage on ranged attacks; stand up costs movement',
      color: 'text-gray-600 dark:text-gray-400',
    },
  ];

  return (
    <GmToolCard
      id="conditions-reference"
      title="Conditions Reference"
      hint="Common conditions and their effects"
      icon={AlertTriangle}
      iconClassName="text-red-500"
      defaultOpen={false}
    >
      <div className="grid gap-1 sm:grid-cols-2">
        {conditions.map(c => (
          <div key={c.name} className="bg-muted/50 rounded-md px-2 py-1.5">
            <p className={`text-xs font-bold ${c.color}`}>{c.name}</p>
            <p className="text-muted-foreground text-xs">{c.effect}</p>
          </div>
        ))}
      </div>
    </GmToolCard>
  );
}
