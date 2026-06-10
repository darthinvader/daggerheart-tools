import { type ReactNode } from 'react';

import { CharacterNotesDisplay } from '@/components/character-notes';
import type { TabProps } from '@/components/demo/demo-types';
import { SessionTracker } from '@/components/session-tracker';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import { NOTES_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';

function NotesColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="sheet-section-notes-col">
      <header className="sheet-section-notes-col-header">{title}</header>
      <div className="sheet-section-notes-col-body">{children}</div>
    </div>
  );
}

/** Session: session log, journal, and campaign notes. */
export function NotesSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();

  if (isCompact) {
    return (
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
  }

  return (
    <div className="sheet-section sheet-section-notes">
      <NotesColumn title="Session log">
        <SheetSectionGuard section="sessions" preferences={state.quickView}>
          <SessionTracker
            sessions={state.sessions}
            currentSessionId={state.currentSessionId}
            onChange={handlers.setSessions}
          />
        </SheetSectionGuard>
      </NotesColumn>
      <NotesColumn title="Journal">
        <SheetSectionGuard section="notes" preferences={state.quickView}>
          <CharacterNotesDisplay
            notes={state.notes}
            onChange={handlers.setNotes}
          />
        </SheetSectionGuard>
      </NotesColumn>
      <NotesColumn title="Campaign">
        <SheetSectionGuard
          section="campaignNotes"
          preferences={state.quickView}
        >
          <div className="space-y-2">
            <Label htmlFor="campaign-notes-desktop" className="sr-only">
              Campaign notes
            </Label>
            <Textarea
              id="campaign-notes-desktop"
              value={state.campaignNotes}
              onChange={e => handlers.setCampaignNotes(e.target.value)}
              placeholder="Quest hooks, party agreements, GM reminders…"
              className="min-h-[10rem]"
            />
          </div>
        </SheetSectionGuard>
      </NotesColumn>
    </div>
  );
}
