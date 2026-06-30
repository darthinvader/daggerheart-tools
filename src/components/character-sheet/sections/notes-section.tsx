import { useMemo } from 'react';

import {
  NotesCampaignPanel,
  NotesJournalPanel,
  NotesSessionsPanel,
} from '@/components/character-notes/notes-studio';
import type { TabProps } from '@/components/character-sheet/types';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { NOTES_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const NOTES_GRID = getSectionGridConfig('notes');

const NOTES_RAIL = [
  { id: NOTES_ZONES.log, label: NOTES_GRID.labels.sessions },
  { id: NOTES_ZONES.journal, label: NOTES_GRID.labels.journal },
  { id: NOTES_ZONES.campaign, label: NOTES_GRID.labels.campaign },
] as const;

/** Session: session log, journal, and campaign notes. */
export function NotesSection(props: TabProps) {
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
      sessions: (
        <CombatPanel className="notes-sessions-panel">
          <NotesSessionsPanel {...panelProps} />
        </CombatPanel>
      ),
      journal: (
        <CombatPanel className="notes-journal-panel">
          <NotesJournalPanel {...panelProps} />
        </CombatPanel>
      ),
      campaign: (
        <CombatPanel className="notes-campaign-panel">
          <NotesCampaignPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [panelProps]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...NOTES_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={NOTES_ZONES.log}
          title={NOTES_GRID.labels.sessions}
          hint={NOTES_GRID.hints.sessions}
          variant="lite"
          defaultOpen
        >
          <NotesSessionsPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={NOTES_ZONES.journal}
          title={NOTES_GRID.labels.journal}
          hint={NOTES_GRID.hints.journal}
          variant="lite"
        >
          <NotesJournalPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={NOTES_ZONES.campaign}
          title={NOTES_GRID.labels.campaign}
          hint={NOTES_GRID.hints.campaign}
          variant="lite"
        >
          <NotesCampaignPanel {...props} surface="flow" />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="notes"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
