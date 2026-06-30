import { Users } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function PlayerSpotlightCard({ players }: { players?: string[] }) {
  const [spotlit, setSpotlit] = useState<Set<string>>(new Set());

  const playerList = players?.length
    ? players
    : ['Player 1', 'Player 2', 'Player 3', 'Player 4'];

  const toggle = (name: string) => {
    setSpotlit(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4 text-violet-500" />
            Spotlight Tracker
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSpotlit(new Set())}
          >
            Reset
          </Button>
        </CardTitle>
        <CardDescription>
          Track who&apos;s had screen time this scene
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-1.5">
          {playerList.map(p => (
            <Button
              key={p}
              size="sm"
              variant={spotlit.has(p) ? 'default' : 'outline'}
              onClick={() => toggle(p)}
              className="text-xs"
            >
              {spotlit.has(p) ? '✓ ' : ''}
              {p}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground mt-2 text-xs">
          {spotlit.size}/{playerList.length} players spotlit
        </p>
      </CardContent>
    </Card>
  );
}
