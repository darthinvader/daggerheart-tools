import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { RestModal } from '@/components/rest';
import type { RestResult } from '@/components/rest';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTierFromLevel } from '@/lib/character-stats-engine';

interface PlayRestShortcutProps {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  onRest: (result: RestResult) => void;
}

/** Compact rest trigger — one tap to open the rest modal. */
export function PlayRestShortcut({
  state,
  handlers,
  onRest,
}: PlayRestShortcutProps) {
  const [isRestModalOpen, setIsRestModalOpen] = useState(false);
  const tier = getTierFromLevel(state.progression.currentLevel);
  const shortRestsToday = state.restState?.shortRestsToday ?? 0;

  return (
    <>
      <div className="play-rest-shortcut">
        <div className="play-rest-shortcut-copy">
          <Sun className="size-3.5 text-amber-500" />
          <span className="text-sm">Short rests</span>
          <Badge
            variant={shortRestsToday >= 3 ? 'destructive' : 'secondary'}
            className="text-xs"
          >
            {shortRestsToday}/3
          </Badge>
        </div>
        <Button onClick={() => setIsRestModalOpen(true)} size="sm">
          <Moon className="mr-1.5 size-3.5" />
          Rest
        </Button>
      </div>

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
        activeEffects={state.activeEffects}
        onActiveEffectsChange={handlers.setActiveEffects}
        onRestComplete={result => {
          onRest(result);
          setIsRestModalOpen(false);
        }}
      />
    </>
  );
}
