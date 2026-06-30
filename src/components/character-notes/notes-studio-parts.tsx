import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  Plus,
  ScrollText,
  Trash2,
} from 'lucide-react';
import type { ReactNode } from 'react';

import type { NotesJournalCore } from '@/components/character-notes/notes-studio';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { NoteEditor } from './note-editor';
import { NotesListPanel } from './notes-list-panel';

const NOTES_STUDIO_META = {
  sessions: {
    title: 'Session log',
    blurb: 'Track sessions played with this character',
    Icon: CalendarDays,
  },
  journal: {
    title: 'Journal',
    blurb: 'Personal journal entries',
    Icon: BookOpen,
  },
  campaign: {
    title: 'Campaign notes',
    blurb: 'Shared campaign context',
    Icon: ScrollText,
  },
} satisfies Record<string, BuildStudioMeta>;

export type NotesStudioSubsection = keyof typeof NOTES_STUDIO_META;

export function NotesHeaderTrailing({
  stats,
  onNew,
  newClassName,
}: {
  stats: string;
  onNew: () => void;
  newClassName?: string;
}) {
  return (
    <div className="notes-studio-header-actions">
      <span className="notes-studio-header-stats">{stats}</span>
      <Button
        type="button"
        size="sm"
        onClick={onNew}
        className={cn(
          'notes-studio-header-btn h-7 gap-1 px-2 text-xs',
          newClassName
        )}
      >
        <Plus className="size-3.5" />
        New
      </Button>
    </div>
  );
}

function NotesStudioMobileBar({
  onBack,
  onDelete,
  hideFrom = 'lg',
}: {
  onBack: () => void;
  onDelete: () => void;
  /** Hide the bar from this breakpoint up (split layouts use lg; overview uses md). */
  hideFrom?: 'md' | 'lg';
}) {
  return (
    <div
      className={cn(
        'notes-studio-mobile-bar mb-1 flex items-center justify-between',
        hideFrom === 'md' ? 'md:hidden' : 'lg:hidden'
      )}
    >
      <Button type="button" variant="ghost" size="sm" onClick={onBack}>
        <ChevronLeft className="mr-1 size-3.5" />
        Back
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-destructive hover:text-destructive"
        onClick={onDelete}
      >
        <Trash2 className="mr-1 size-3.5" />
        Delete
      </Button>
    </div>
  );
}

export function NotesStudioEmptyHint({ children }: { children: ReactNode }) {
  return (
    <p className="notes-studio-empty text-muted-foreground text-center text-xs">
      {children}
    </p>
  );
}

export function NotesStudioEditorPane({
  onBack,
  onDelete,
  children,
}: {
  onBack: () => void;
  onDelete: () => void;
  children: ReactNode;
}) {
  return (
    <div className="notes-studio-editor-pane flex min-h-0 flex-1 flex-col">
      <NotesStudioMobileBar onBack={onBack} onDelete={onDelete} />
      {children}
    </div>
  );
}

export function NotesStudioBody({
  subsection,
  surface,
  trailing,
  children,
}: {
  subsection: NotesStudioSubsection;
  surface?: RestStudioSurface;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="notes"
      surface={surface}
      meta={NOTES_STUDIO_META[subsection]}
      trailing={trailing}
      headerMinimal
    >
      {children}
    </BuildStudioBody>
  );
}

export function NotesStudioSplit({
  list,
  editor,
  listHidden,
  editorHidden,
}: {
  list: ReactNode;
  editor: ReactNode;
  listHidden?: boolean;
  editorHidden?: boolean;
}) {
  return (
    <div className="notes-studio-split flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
      <div
        className={cn(
          'notes-studio-split-list min-h-0 flex-1 lg:max-w-[42%]',
          listHidden && 'hidden lg:flex'
        )}
      >
        {list}
      </div>
      <div
        className={cn(
          'notes-studio-split-editor min-h-0 flex-1',
          editorHidden && 'hidden lg:flex'
        )}
      >
        {editor}
      </div>
    </div>
  );
}

export function JournalStudio({ studio }: { studio: NotesJournalCore }) {
  const {
    selectedNote,
    filteredNotes,
    selectedId,
    searchQuery,
    categoryFilter,
    setSearchQuery,
    setCategoryFilter,
    setSelectedId,
    handleAddNote,
    handleUpdateNote,
    handleDeleteNote,
    handleTogglePin,
  } = studio;

  const list = (
    <NotesListPanel
      notes={filteredNotes}
      selectedId={selectedId}
      searchQuery={searchQuery}
      categoryFilter={categoryFilter}
      onSearchChange={setSearchQuery}
      onCategoryChange={setCategoryFilter}
      onSelect={setSelectedId}
      onAdd={handleAddNote}
      onDelete={handleDeleteNote}
      onTogglePin={handleTogglePin}
      compact
    />
  );

  const editor = selectedNote ? (
    <NotesStudioEditorPane
      onBack={() => setSelectedId(null)}
      onDelete={() => handleDeleteNote(selectedNote.id)}
    >
      <NoteEditor note={selectedNote} onChange={handleUpdateNote} compact />
    </NotesStudioEditorPane>
  ) : (
    <NotesStudioEmptyHint>
      Select a note or create a new one.
    </NotesStudioEmptyHint>
  );

  return (
    <div className="sheet-notes-embedded flex min-h-0 flex-1 flex-col overflow-hidden">
      <NotesStudioSplit
        list={list}
        editor={editor}
        listHidden={!!selectedNote}
        editorHidden={!selectedNote}
      />
    </div>
  );
}
