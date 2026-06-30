import { BookOpen } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function GmMovesCheatCard() {
  const softMoves = [
    'Reveal an unwelcome truth',
    'Foreshadow trouble',
    'Put someone in a tough spot',
    'Offer an opportunity with a cost',
    'Tell them the consequences and ask',
  ];
  const hardMoves = [
    'Deal damage or inflict a condition',
    "Use an adversary's feature",
    'Make an irreversible change',
    'Separate the party',
    'Advance a threat or countdown',
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BookOpen className="h-4 w-4 text-teal-500" />
          GM Moves Cheat Sheet
        </CardTitle>
        <CardDescription>Quick reminder of available moves</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="mb-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            Soft Moves
          </p>
          <ul className="space-y-0.5">
            {softMoves.map(m => (
              <li
                key={m}
                className="text-muted-foreground flex items-start gap-1.5 text-xs"
              >
                <span className="mt-0.5 text-amber-500">→</span> {m}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-red-600 dark:text-red-400">
            Hard Moves
          </p>
          <ul className="space-y-0.5">
            {hardMoves.map(m => (
              <li
                key={m}
                className="text-muted-foreground flex items-start gap-1.5 text-xs"
              >
                <span className="mt-0.5 text-red-500">→</span> {m}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
