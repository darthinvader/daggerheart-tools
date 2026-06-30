import { Swords } from 'lucide-react';

import type { TabProps } from '@/components/character-sheet/types';
import { QuickCombatSummary } from '@/components/quick-view/quick-combat-summary';
import { QuickThresholdsInfo } from '@/components/quick-view/quick-thresholds-info';
import { cn } from '@/lib/utils';

interface PlayFightStatsProps {
  state: TabProps['state'];
  className?: string;
}

/** Evasion, proficiency, and damage thresholds — read-only at the table. */
export function PlayFightStats({ state, className }: PlayFightStatsProps) {
  return (
    <div className={cn('play-fight-stats', className)}>
      <div className="mb-2 flex items-center gap-2">
        <Swords className="text-muted-foreground size-4" />
        <span className="text-sm font-semibold">Fight stats</span>
      </div>
      <div className="play-fight-stats-readout flex flex-col gap-3">
        <QuickCombatSummary
          coreScores={state.coreScores}
          thresholds={state.thresholds}
        />
        <QuickThresholdsInfo thresholds={state.thresholds} />
      </div>
    </div>
  );
}
