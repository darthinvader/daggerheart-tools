import { CharacterNotesDisplay } from '@/components/character-notes';
import type { TabProps } from '@/components/demo/demo-types';
import { SessionTracker } from '@/components/session-tracker';
import { CharacterSectionLink } from '@/components/shared/character-section-link';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { STATS_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';

const SESSION_GROUPS = [
  { id: 'session-log', label: 'Log' },
  { id: 'session-notes', label: 'Notes' },
] as const;

/** Session mini-app: session log and journal notes only. Downtime/countdowns live in Stats. */
export function SessionSection({ state, handlers }: TabProps) {
  return (
    <SheetFlowSurface>
      <SheetFlowRail items={[...SESSION_GROUPS]} />
      <SheetFlowZones>
        <SheetFlowZone
          id="session-log"
          title="Session history"
          hint="Track sessions played with this character"
          defaultOpen
        >
          <SheetSectionGuard section="sessions" preferences={state.quickView}>
            <SessionTracker
              sessions={state.sessions}
              currentSessionId={state.currentSessionId}
              onChange={handlers.setSessions}
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <SheetFlowZone
          id="session-notes"
          title="Notes & journal"
          hint="Campaign notes and personal journal entries"
        >
          <SheetSectionGuard section="notes" preferences={state.quickView}>
            <CharacterNotesDisplay
              notes={state.notes}
              onChange={handlers.setNotes}
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <aside className="sheet-flow-zone-hint-row px-1 pb-2">
          <p className="text-muted-foreground text-xs leading-relaxed">
            Between-session projects and table countdowns live in{' '}
            <CharacterSectionLink
              section="stats"
              zoneId={STATS_ZONES.downtime}
              label="Stats → Downtime"
              variant="inline"
            />{' '}
            and{' '}
            <CharacterSectionLink
              section="stats"
              zoneId={STATS_ZONES.actions}
              label="Stats → Actions"
              variant="inline"
            />
            .
          </p>
        </aside>
      </SheetFlowZones>
    </SheetFlowSurface>
  );
}
