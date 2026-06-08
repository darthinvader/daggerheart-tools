import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';

import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { RestModal } from '@/components/rest';
import type { RestResult } from '@/components/rest';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTierFromLevel } from '@/lib/character-stats-engine';
import { cn } from '@/lib/utils';

import type { DemoState } from '../demo-types';

interface RestGridProps {
  state: DemoState;
  onRest: (result: RestResult) => void;
}

export function RestGrid({ state, onRest }: RestGridProps) {
  const shell = useSheetShellClasses('max-w-md');
  const [isRestModalOpen, setIsRestModalOpen] = useState(false);
  const tier = getTierFromLevel(state.progression.currentLevel);
  const shortRestsToday = state.restState?.shortRestsToday ?? 0;

  return (
    <>
      <section className={shell.shell}>
        <div className={cn(shell.header, 'gap-2')}>
          <div className="flex items-center gap-2">
            <Moon className="size-4" />
            <h3 className={shell.title}>Rest</h3>
          </div>
          <Button onClick={() => setIsRestModalOpen(true)} size="sm">
            Take a Rest
          </Button>
        </div>
        <div className={cn(shell.bodyPadded, 'space-y-2')}>
          <div className="flex items-center gap-2">
            <Sun className="size-3.5 text-amber-500" />
            <span className="text-sm">Short rests:</span>
            <Badge
              variant={shortRestsToday >= 3 ? 'destructive' : 'secondary'}
              className="text-xs"
            >
              {shortRestsToday}/3 available
            </Badge>
          </div>
          <div className="text-muted-foreground text-xs">
            <p>Short rest: 2 downtime moves, 1d4+Tier recovery.</p>
            <p>
              Long rest: 2 downtime moves, full recovery (resets short rests).
            </p>
          </div>
        </div>
      </section>

      <RestModal
        isOpen={isRestModalOpen}
        onClose={() => setIsRestModalOpen(false)}
        tier={tier}
        currentHp={state.resources.hp.current}
        maxHp={state.resources.hp.max}
        currentStress={state.resources.stress.current}
        maxStress={state.resources.stress.max}
        currentArmorMarked={
          state.resources.armorScore.max - state.resources.armorScore.current
        }
        totalArmorSlots={state.resources.armorScore.max}
        shortRestsToday={state.restState?.shortRestsToday}
        onRestComplete={result => {
          onRest(result);
          setIsRestModalOpen(false);
        }}
      />
    </>
  );
}
