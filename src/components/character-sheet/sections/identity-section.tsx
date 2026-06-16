import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import {
  IdentityBackgroundPanel,
  IdentityConnectionsPanel,
  IdentityProfilePanel,
} from '@/components/identity/identity-studio';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { IDENTITY_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const IDENTITY_GRID = getSectionGridConfig('identity');

const IDENTITY_RAIL = [
  { id: IDENTITY_ZONES.profile, label: IDENTITY_GRID.labels.profile },
  {
    id: IDENTITY_ZONES.background,
    label: IDENTITY_GRID.labels.background,
  },
  {
    id: IDENTITY_ZONES.connections,
    label: IDENTITY_GRID.labels.connections,
  },
] as const;

/** Build: profile, background, and connections. */
export function IdentitySection(props: TabProps) {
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
      profile: (
        <CombatPanel className="identity-profile-panel">
          <IdentityProfilePanel
            {...panelProps}
            sections={['basic', 'appearance']}
          />
        </CombatPanel>
      ),
      background: (
        <CombatPanel className="identity-background-panel">
          <IdentityBackgroundPanel
            {...panelProps}
            sections={['background', 'classBackground', 'startingItem']}
          />
        </CombatPanel>
      ),
      connections: (
        <CombatPanel className="identity-connections-panel">
          <IdentityConnectionsPanel
            {...panelProps}
            sections={['connections']}
          />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...IDENTITY_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={IDENTITY_ZONES.profile}
          title={IDENTITY_GRID.labels.profile}
          hint={IDENTITY_GRID.hints.profile}
          variant="lite"
          defaultOpen
        >
          <IdentityProfilePanel
            {...props}
            surface="flow"
            sections={['basic', 'appearance']}
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={IDENTITY_ZONES.background}
          title={IDENTITY_GRID.labels.background}
          hint={IDENTITY_GRID.hints.background}
          variant="lite"
        >
          <IdentityBackgroundPanel
            {...props}
            surface="flow"
            sections={['background', 'classBackground', 'startingItem']}
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={IDENTITY_ZONES.connections}
          title={IDENTITY_GRID.labels.connections}
          hint={IDENTITY_GRID.hints.connections}
          variant="lite"
        >
          <IdentityConnectionsPanel
            {...props}
            surface="flow"
            sections={['connections']}
          />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="identity"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
