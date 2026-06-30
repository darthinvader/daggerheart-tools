import { useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import {
  FeaturesCustomPanel,
  FeaturesSheetSectionsPanel,
} from '@/components/features/features-studio';
import {
  StatsAncestryPanel,
  StatsClassPanel,
  StatsCommunityPanel,
  StatsSubclassPanel,
} from '@/components/stats/stats-studio';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { FEATURES_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const FEATURES_GRID = getSectionGridConfig('features');

const FEATURES_RAIL = [
  { id: FEATURES_ZONES.ancestry, label: FEATURES_GRID.labels.ancestry },
  { id: FEATURES_ZONES.community, label: FEATURES_GRID.labels.community },
  { id: FEATURES_ZONES.class, label: FEATURES_GRID.labels.class },
  { id: FEATURES_ZONES.subclass, label: FEATURES_GRID.labels.subclass },
  { id: FEATURES_ZONES.sheet, label: FEATURES_GRID.labels['sheet-toggles'] },
  { id: FEATURES_ZONES.custom, label: FEATURES_GRID.labels.custom },
] as const;

/** Build: heritage picks, sheet section toggles, and custom abilities. */
export function FeaturesSection(props: TabProps) {
  const { state, handlers } = props;

  const panelProps = useMemo(
    () => ({
      state,
      handlers,
      surface: 'grid' as const,
    }),
    [state, handlers]
  );

  const panels = useMemo(
    () => ({
      ancestry: (
        <CombatPanel className="stats-ancestry-panel">
          <StatsAncestryPanel {...panelProps} />
        </CombatPanel>
      ),
      community: (
        <CombatPanel className="stats-community-panel">
          <StatsCommunityPanel {...panelProps} />
        </CombatPanel>
      ),
      class: (
        <CombatPanel className="stats-class-panel">
          <StatsClassPanel {...panelProps} />
        </CombatPanel>
      ),
      subclass: (
        <CombatPanel className="stats-subclass-panel">
          <StatsSubclassPanel {...panelProps} />
        </CombatPanel>
      ),
      'sheet-toggles': (
        <CombatPanel className="features-sheet-panel">
          <FeaturesSheetSectionsPanel {...panelProps} />
        </CombatPanel>
      ),
      custom: (
        <CombatPanel className="features-custom-panel">
          <FeaturesCustomPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...FEATURES_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={FEATURES_ZONES.ancestry}
          title={FEATURES_GRID.labels.ancestry}
          hint={FEATURES_GRID.hints.ancestry}
          variant="lite"
          defaultOpen
        >
          <StatsAncestryPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.community}
          title={FEATURES_GRID.labels.community}
          hint={FEATURES_GRID.hints.community}
          variant="lite"
        >
          <StatsCommunityPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.class}
          title={FEATURES_GRID.labels.class}
          hint={FEATURES_GRID.hints.class}
          variant="lite"
        >
          <StatsClassPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.subclass}
          title={FEATURES_GRID.labels.subclass}
          hint={FEATURES_GRID.hints.subclass}
          variant="lite"
        >
          <StatsSubclassPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.sheet}
          title={FEATURES_GRID.labels['sheet-toggles']}
          hint={FEATURES_GRID.hints['sheet-toggles']}
          variant="lite"
        >
          <FeaturesSheetSectionsPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.custom}
          title={FEATURES_GRID.labels.custom}
          hint={FEATURES_GRID.hints.custom}
          variant="lite"
        >
          <FeaturesCustomPanel {...props} surface="flow" />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="features"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
