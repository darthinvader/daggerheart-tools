import { Users } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { GmToolCard } from './gm-tool-card';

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
    <GmToolCard
      id="player-spotlight"
      title="Spotlight Tracker"
      hint="Track who's had screen time this scene"
      icon={Users}
      iconClassName="text-violet-500"
    >
      <div className="mb-2 flex justify-end">
        <Button size="sm" variant="ghost" onClick={() => setSpotlit(new Set())}>
          Reset
        </Button>
      </div>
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
    </GmToolCard>
  );
}
