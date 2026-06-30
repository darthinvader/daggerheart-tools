import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react';

import {
  JournalStudio,
  NotesHeaderTrailing,
  NotesStudioBody,
} from '@/components/character-notes/notes-studio-parts';
import type { TabProps } from '@/components/character-sheet/types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  SessionTracker,
  type SessionTrackerNewHandler,
} from '@/components/session-tracker/session-tracker';
import { getSessionStats } from '@/components/session-tracker/session-utils';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';
import { Textarea } from '@/components/ui/textarea';
import type { SheetSectionPreferences } from '@/lib/schemas/quick-view';

import type { NotesStudioSubsection } from './notes-studio-parts';
import {
  createNote,
  filterNotesByCategory,
  searchNotes,
  sortNotes,
} from './notes-utils';
import type { CharacterNote, NoteCategory } from './types';

export type NotesJournalCore = ReturnType<typeof useNotesJournalCore>;

function useNotesJournalCore(
  notes: CharacterNote[],
  onChange: (notes: CharacterNote[]) => void
) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NoteCategory | 'all'>(
    'all'
  );

  const selectedNote = useMemo(
    () => notes.find(n => n.id === selectedId) ?? null,
    [notes, selectedId]
  );

  const filteredNotes = useMemo(
    () =>
      sortNotes(
        searchNotes(filterNotesByCategory(notes, categoryFilter), searchQuery)
      ),
    [notes, categoryFilter, searchQuery]
  );

  const handleAddNote = useCallback(() => {
    const newNote = createNote('New Note');
    onChange([...notes, newNote]);
    setSelectedId(newNote.id);
  }, [notes, onChange]);

  const handleUpdateNote = useCallback(
    (updated: CharacterNote) => {
      onChange(notes.map(n => (n.id === updated.id ? updated : n)));
    },
    [notes, onChange]
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      onChange(notes.filter(n => n.id !== id));
      setSelectedId(current => (current === id ? null : current));
    },
    [notes, onChange]
  );

  const handleTogglePin = useCallback(
    (id: string) => {
      onChange(
        notes.map(n => (n.id === id ? { ...n, isPinned: !n.isPinned } : n))
      );
    },
    [notes, onChange]
  );

  return {
    selectedId,
    selectedNote,
    filteredNotes,
    searchQuery,
    categoryFilter,
    count: notes.length,
    setSearchQuery,
    setCategoryFilter,
    setSelectedId,
    handleAddNote,
    handleUpdateNote,
    handleDeleteNote,
    handleTogglePin,
  };
}

type NotesPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
};

function NotesPanel({
  subsection,
  guardSection,
  surface,
  state,
  trailing,
  children,
}: {
  subsection: NotesStudioSubsection;
  guardSection: keyof SheetSectionPreferences;
  surface?: RestStudioSurface;
  state: NotesPanelProps['state'];
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <StudioPanelRoot surface={surface}>
      <StudioPanelShell
        namespace="notes"
        subsection={subsection}
        surface={surface}
        scrollClassName="notes-studio-scroll"
        dataTierAttr="data-notes-tier"
      >
        <NotesStudioBody
          subsection={subsection}
          surface={surface}
          trailing={trailing}
        >
          <SheetSectionGuard
            section={guardSection}
            preferences={state.quickView}
          >
            {children}
          </SheetSectionGuard>
        </NotesStudioBody>
      </StudioPanelShell>
    </StudioPanelRoot>
  );
}

function NotesSessionsBody({ state, handlers, surface }: NotesPanelProps) {
  const handleNewRef = useRef<SessionTrackerNewHandler>(() => {});
  const handleNewReady = useCallback((handleNew: SessionTrackerNewHandler) => {
    handleNewRef.current = handleNew;
  }, []);
  const stats = useMemo(
    () => getSessionStats(state.sessions ?? []),
    [state.sessions]
  );

  return (
    <NotesPanel
      subsection="sessions"
      guardSection="sessions"
      surface={surface}
      state={state}
      trailing={
        <NotesHeaderTrailing
          stats={`${stats.count} · ${stats.totalXp} XP · ${stats.totalGold}g`}
          onNew={() => handleNewRef.current()}
          newClassName="notes-studio-new-session"
        />
      }
    >
      <SessionTracker
        sessions={state.sessions}
        currentSessionId={state.currentSessionId}
        onChange={handlers.setSessions}
        embedded
        hideToolbar
        onNewReady={handleNewReady}
      />
    </NotesPanel>
  );
}

function NotesJournalBody({ state, handlers, surface }: NotesPanelProps) {
  const studio = useNotesJournalCore(state.notes, handlers.setNotes);

  return (
    <NotesPanel
      subsection="journal"
      guardSection="notes"
      surface={surface}
      state={state}
      trailing={
        <NotesHeaderTrailing
          stats={`${studio.count} ${studio.count === 1 ? 'note' : 'notes'}`}
          onNew={studio.handleAddNote}
          newClassName="notes-studio-new-note"
        />
      }
    >
      <JournalStudio studio={studio} />
    </NotesPanel>
  );
}

function NotesCampaignBody({ state, handlers, surface }: NotesPanelProps) {
  return (
    <NotesPanel
      subsection="campaign"
      guardSection="campaignNotes"
      surface={surface}
      state={state}
    >
      <Textarea
        id={`campaign-notes-${surface ?? 'grid'}`}
        value={state.campaignNotes}
        onChange={e => handlers.setCampaignNotes(e.target.value)}
        placeholder="Quest hooks, party agreements, GM reminders…"
        className="notes-studio-textarea min-h-0 flex-1 resize-none border-0 bg-transparent p-0 text-xs shadow-none focus-visible:ring-0"
        rows={1}
        aria-label="Campaign notes"
      />
    </NotesPanel>
  );
}

export function NotesSessionsPanel(props: NotesPanelProps) {
  return <NotesSessionsBody {...props} />;
}

export function NotesJournalPanel(props: NotesPanelProps) {
  return <NotesJournalBody {...props} />;
}

export function NotesCampaignPanel(props: NotesPanelProps) {
  return <NotesCampaignBody {...props} />;
}
