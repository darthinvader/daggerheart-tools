import { AlertTriangle, ChevronDown } from 'lucide-react';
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

export function ConditionsReferenceCard() {
  const [open, setOpen] = useState(false);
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
    <Card>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Conditions Reference
              <ChevronDown
                className={`ml-auto h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
              />
            </CardTitle>
            <CardDescription>
              Common conditions and their effects
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-1.5">
            {conditions.map(c => (
              <div key={c.name} className="bg-muted/50 rounded-md px-2 py-1.5">
                <p className={`text-xs font-bold ${c.color}`}>{c.name}</p>
                <p className="text-muted-foreground text-xs">{c.effect}</p>
              </div>
            ))}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
