import { useMemo } from 'react';

import type { LevelUpSectionContext } from '@/components/character-sheet/character-section-renderer';
import type { TabProps } from '@/components/character-sheet/types';
import {
  LevelHistoryPanel,
  LevelOverviewPanel,
} from '@/components/level/level-studio';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { LEVEL_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const LEVEL_GRID = getSectionGridConfig('level');

const LEVEL_RAIL = [
  { id: LEVEL_ZONES.overview, label: LEVEL_GRID.labels.overview },
  { id: LEVEL_ZONES.history, label: LEVEL_GRID.labels.history },
] as const;

/** Build: level, tier, and advancement history. */
export function LevelSection(
  props: TabProps & { levelUp?: LevelUpSectionContext }
) {
  const { state, handlers, levelUp } = props;

  const panelProps = useMemo(
    () => ({
      state,
      handlers,
      surface: 'grid' as const,
      levelUp,
    }),
    [state, handlers, levelUp]
  );

  const panels = useMemo(
    () => ({
      overview: (
        <CombatPanel className="level-overview-panel">
          <LevelOverviewPanel {...panelProps} />
        </CombatPanel>
      ),
      history: (
        <CombatPanel className="level-history-panel">
          <LevelHistoryPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...LEVEL_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={LEVEL_ZONES.overview}
          title={LEVEL_GRID.labels.overview}
          hint={LEVEL_GRID.hints.overview}
          variant="lite"
          defaultOpen
        >
          <LevelOverviewPanel {...props} surface="flow" levelUp={levelUp} />
        </SheetFlowZone>
        <SheetFlowZone
          id={LEVEL_ZONES.history}
          title={LEVEL_GRID.labels.history}
          hint={LEVEL_GRID.hints.history}
          variant="lite"
        >
          <LevelHistoryPanel {...props} surface="flow" />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="level"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
