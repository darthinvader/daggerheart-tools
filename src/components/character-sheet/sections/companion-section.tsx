import { useMemo } from 'react';

import {
  CompanionProfilePanel,
  CompanionStressPanel,
  CompanionTrainingPanel,
} from '@/components/character-sheet/companion-studio';
import type { TabProps } from '@/components/character-sheet/types';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { COMPANION_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { useHasCompanionFeature } from './shared';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const COMPANION_GRID = getSectionGridConfig('companion');

const COMPANION_RAIL = [
  { id: COMPANION_ZONES.profile, label: COMPANION_GRID.labels.profile },
  { id: COMPANION_ZONES.stress, label: COMPANION_GRID.labels.stress },
  { id: COMPANION_ZONES.training, label: COMPANION_GRID.labels.training },
] as const;

/** Build: companion sheet and training — nav hidden unless enabled. */
export function CompanionSheetSection(props: TabProps) {
  const { state, handlers } = props;
  const hasCompanionFeature = useHasCompanionFeature(state.classSelection);

  const panelProps = useMemo(
    () => ({
      state,
      handlers,
      hasCompanionFeature,
      surface: 'grid' as const,
    }),
    [state, handlers, hasCompanionFeature]
  );

  const panels = useMemo(
    () => ({
      profile: (
        <CombatPanel className="companion-profile-panel">
          <CompanionProfilePanel {...panelProps} />
        </CombatPanel>
      ),
      stress: (
        <CombatPanel className="companion-stress-panel">
          <CompanionStressPanel {...panelProps} />
        </CombatPanel>
      ),
      training: (
        <CombatPanel className="companion-training-panel">
          <CompanionTrainingPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...COMPANION_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={COMPANION_ZONES.profile}
          title={COMPANION_GRID.labels.profile}
          hint={COMPANION_GRID.hints.profile}
          variant="lite"
          defaultOpen
        >
          <CompanionProfilePanel
            {...props}
            hasCompanionFeature={hasCompanionFeature}
            surface="flow"
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={COMPANION_ZONES.stress}
          title={COMPANION_GRID.labels.stress}
          hint={COMPANION_GRID.hints.stress}
          variant="lite"
        >
          <CompanionStressPanel
            {...props}
            hasCompanionFeature={hasCompanionFeature}
            surface="flow"
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={COMPANION_ZONES.training}
          title={COMPANION_GRID.labels.training}
          hint={COMPANION_GRID.hints.training}
          variant="lite"
        >
          <CompanionTrainingPanel
            {...props}
            hasCompanionFeature={hasCompanionFeature}
            surface="flow"
          />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="companion"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
