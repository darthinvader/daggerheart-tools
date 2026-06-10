import { Footprints, Target } from 'lucide-react';

import type { CoreScoresState } from '@/components/core-scores';
import {
  getDisplayMassiveThreshold,
  shouldShowMassiveThreshold,
} from '@/lib/character-sheet/threshold-display';
import type { ThresholdsSettings } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

import { CombatDamageFlow } from './combat-damage-flow';
import { CombatPanel, CombatTile, CombatTileGrid } from './combat-panel-ui';

interface CombatBattleScoresPanelProps {
  coreScores: CoreScoresState;
  thresholds: ThresholdsSettings;
  className?: string;
}

/** Combat grid: evasion, proficiency, and SRD damage threshold ladder. */
export function CombatBattleScoresPanel({
  coreScores,
  thresholds,
  className,
}: CombatBattleScoresPanelProps) {
  const showMassiveRule = shouldShowMassiveThreshold(thresholds);
  const massiveValue = getDisplayMassiveThreshold(thresholds);

  return (
    <CombatPanel className={cn('combat-battle-scores-panel', className)}>
      <CombatTileGrid className="shrink-0">
        <CombatTile
          icon={Footprints}
          value={coreScores.evasion}
          label="Evasion"
          tone="neutral"
        />
        <CombatTile
          icon={Target}
          value={`+${coreScores.proficiency}`}
          label="Proficiency"
          tone="neutral"
        />
      </CombatTileGrid>

      <CombatDamageFlow
        className="min-h-0 flex-1"
        major={thresholds.values.major}
        severe={thresholds.values.severe}
        massiveValue={massiveValue}
        showMassive={showMassiveRule}
      />
    </CombatPanel>
  );
}
