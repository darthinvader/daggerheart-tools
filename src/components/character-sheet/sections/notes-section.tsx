import { useMemo } from 'react';

import { CharacterNotesDisplay } from '@/components/character-notes/character-notes-display';
import type { TabProps } from '@/components/demo/demo-types';
import { SessionTracker } from '@/components/session-tracker/session-tracker';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { NOTES_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** Session: session log, journal, and campaign notes. */
export function NotesSection({ state, handlers }: TabProps) {
  const panels = useMemo(
    () => ({
      sessions: (
        <CombatPanel>
          <SheetSectionGuard section="sessions" preferences={state.quickView}>
            <SessionTracker
              sessions={state.sessions}
              currentSessionId={state.currentSessionId}
              onChange={handlers.setSessions}
              embedded
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
      journal: (
        <CombatPanel>
          <SheetSectionGuard section="notes" preferences={state.quickView}>
            <CharacterNotesDisplay
              notes={state.notes}
              onChange={handlers.setNotes}
              embedded
            />
          </SheetSectionGuard>
        </CombatPanel>
      ),
      campaign: (
        <CombatPanel>
          <SheetSectionGuard
            section="campaignNotes"
            preferences={state.quickView}
          >
            <div className="space-y-2">
              <Label htmlFor="campaign-notes-grid">Campaign notes</Label>
              <Textarea
                id="campaign-notes-grid"
                value={state.campaignNotes}
                onChange={e => handlers.setCampaignNotes(e.target.value)}
                placeholder="Quest hooks, party agreements, GM reminders…"
                className="min-h-[10rem]"
              />
            </div>
          </SheetSectionGuard>
        </CombatPanel>
      ),
    }),
    [state, handlers]
  );

  const mobile = (
    <SheetFlowSurface>
      <SheetFlowZones>
        <SheetFlowZone
          id={NOTES_ZONES.log}
          title="Session history"
          hint="Track sessions played with this character"
          defaultOpen
        >
          <SheetSectionGuard section="sessions" preferences={state.quickView}>
            <SessionTracker
              sessions={state.sessions}
              currentSessionId={state.currentSessionId}
              onChange={handlers.setSessions}
              embedded
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <SheetFlowZone
          id={NOTES_ZONES.journal}
          title="Notes & journal"
          hint="Personal journal entries"
        >
          <SheetSectionGuard section="notes" preferences={state.quickView}>
            <CharacterNotesDisplay
              notes={state.notes}
              onChange={handlers.setNotes}
              embedded
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <SheetFlowZone
          id={NOTES_ZONES.campaign}
          title="Campaign notes"
          hint="Shared campaign context separate from personal journal"
        >
          <SheetSectionGuard
            section="campaignNotes"
            preferences={state.quickView}
          >
            <div className="space-y-2">
              <Label htmlFor="campaign-notes">Campaign notes</Label>
              <Textarea
                id="campaign-notes"
                value={state.campaignNotes}
                onChange={e => handlers.setCampaignNotes(e.target.value)}
                placeholder="Quest hooks, party agreements, GM reminders…"
                rows={6}
              />
            </div>
          </SheetSectionGuard>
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
