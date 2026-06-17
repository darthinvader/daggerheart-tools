import { CharacterNotesDisplay } from '@/components/character-notes/character-notes-display';
import { NotesStudioBody } from '@/components/character-notes/notes-studio-parts';
import type { TabProps } from '@/components/demo/demo-types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import { SessionTracker } from '@/components/session-tracker/session-tracker';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type NotesPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
  variant: 'sessions' | 'journal' | 'campaign';
};

function NotesStudioPanel({
  state,
  handlers,
  surface,
  variant,
}: NotesPanelProps) {
  return (
    <StudioPanelShell
      namespace="notes"
      subsection={variant}
      surface={surface}
      scrollClassName="notes-studio-scroll"
      dataTierAttr="data-notes-tier"
    >
      <NotesStudioBody subsection={variant} surface={surface}>
        {variant === 'sessions' ? (
          <SheetSectionGuard section="sessions" preferences={state.quickView}>
            <SessionTracker
              sessions={state.sessions}
              currentSessionId={state.currentSessionId}
              onChange={handlers.setSessions}
              embedded
            />
          </SheetSectionGuard>
        ) : null}
        {variant === 'journal' ? (
          <SheetSectionGuard section="notes" preferences={state.quickView}>
            <CharacterNotesDisplay
              notes={state.notes}
              onChange={handlers.setNotes}
              embedded
            />
          </SheetSectionGuard>
        ) : null}
        {variant === 'campaign' ? (
          <SheetSectionGuard
            section="campaignNotes"
            preferences={state.quickView}
          >
            <div className="notes-studio-campaign space-y-2">
              <Label htmlFor={`campaign-notes-${surface ?? 'grid'}`}>
                Campaign notes
              </Label>
              <Textarea
                id={`campaign-notes-${surface ?? 'grid'}`}
                value={state.campaignNotes}
                onChange={e => handlers.setCampaignNotes(e.target.value)}
                placeholder="Quest hooks, party agreements, GM reminders…"
                className="notes-studio-textarea min-h-0 flex-1 resize-none"
                rows={surface === 'flow' ? 6 : 8}
              />
            </div>
          </SheetSectionGuard>
        ) : null}
      </NotesStudioBody>
    </StudioPanelShell>
  );
}

export function NotesSessionsPanel(props: Omit<NotesPanelProps, 'variant'>) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <NotesStudioPanel {...props} variant="sessions" />
    </StudioPanelRoot>
  );
}

export function NotesJournalPanel(props: Omit<NotesPanelProps, 'variant'>) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <NotesStudioPanel {...props} variant="journal" />
    </StudioPanelRoot>
  );
}

export function NotesCampaignPanel(props: Omit<NotesPanelProps, 'variant'>) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <NotesStudioPanel {...props} variant="campaign" />
    </StudioPanelRoot>
  );
}
