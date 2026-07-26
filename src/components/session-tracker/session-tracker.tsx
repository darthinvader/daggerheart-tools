import { BookOpen, Coins, Plus, Search, Star } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  NotesStudioEditorPane,
  NotesStudioEmptyHint,
  NotesStudioSplit,
} from '@/components/character-notes/notes-studio-parts';
import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { SessionCard } from './session-card';
import { SessionEditor } from './session-editor';
import {
  createSession,
  getNextSessionNumber,
  getSessionStats,
  sortSessions,
} from './session-utils';
import type { SessionEntry } from './types';

export type SessionTrackerNewHandler = () => void;

interface SessionTrackerProps {
  sessions: SessionEntry[];
  currentSessionId: string | null;
  onChange: (sessions: SessionEntry[], currentId: string | null) => void;
  /** Strip outer shell when parent CombatPanel supplies chrome */
  embedded?: boolean;
  /** Hide inline stats + new row — parent build-studio header owns actions */
  hideToolbar?: boolean;
  onNewReady?: (handleNew: SessionTrackerNewHandler) => void;
}

function SessionStatsRow({
  stats,
}: {
  stats: ReturnType<typeof getSessionStats>;
}) {
  return (
    <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <span>{stats.count} sessions</span>
      <span className="flex items-center gap-1">
        <Star className="h-4 w-4 text-amber-500" />
        {stats.totalXp} total XP
      </span>
      <span className="flex items-center gap-1">
        <Coins className="h-4 w-4 text-yellow-500" />
        {stats.totalGold} total gold
      </span>
    </div>
  );
}

function useSessionTrackerState({
  sessions,
  currentSessionId,
  onChange,
  useInlineEdit,
  hideToolbar,
  onNewReady,
}: {
  sessions: SessionEntry[];
  currentSessionId: string | null;
  onChange: (sessions: SessionEntry[], currentId: string | null) => void;
  useInlineEdit: boolean;
  hideToolbar: boolean;
  onNewReady?: (handleNew: SessionTrackerNewHandler) => void;
}) {
  const safeSessions = useMemo(() => sessions ?? [], [sessions]);
  const [editingSession, setEditingSession] = useState<SessionEntry | null>(
    null
  );
  const [activeId, setActiveId] = useState<string | null>(currentSessionId);
  const [searchQuery, setSearchQuery] = useState('');

  const stats = getSessionStats(safeSessions);
  const sorted = sortSessions(safeSessions);

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sorted;
    const q = searchQuery.toLowerCase();
    return sorted.filter(s =>
      [
        s.title,
        s.summary,
        s.date,
        `session ${s.number}`,
        ...s.notableEvents,
      ].some(field => field?.toLowerCase().includes(q))
    );
  }, [sorted, searchQuery]);

  const handleNew = useCallback(() => {
    const session = createSession(getNextSessionNumber(safeSessions));
    onChange([...safeSessions, session], session.id);
    if (useInlineEdit) {
      setActiveId(session.id);
    } else {
      setEditingSession(session);
    }
  }, [onChange, safeSessions, useInlineEdit]);

  useEffect(() => {
    if (!hideToolbar || !onNewReady) return;
    onNewReady(handleNew);
  }, [hideToolbar, handleNew, onNewReady]);

  const handleSelect = (session: SessionEntry) => {
    onChange(safeSessions, session.id);
    if (useInlineEdit) {
      setActiveId(session.id);
    } else {
      setEditingSession(session);
    }
  };

  const handleDelete = (id: string) => {
    const newSessions = safeSessions.filter(s => s.id !== id);
    const newCurrentId = currentSessionId === id ? null : currentSessionId;
    onChange(newSessions, newCurrentId);
    if (activeId === id) setActiveId(null);
  };

  const handleSave = () => {
    if (!editingSession) return;
    const exists = safeSessions.some(s => s.id === editingSession.id);
    if (exists) {
      onChange(
        safeSessions.map(s =>
          s.id === editingSession.id ? editingSession : s
        ),
        currentSessionId
      );
    } else {
      onChange([...safeSessions, editingSession], editingSession.id);
    }
    setEditingSession(null);
  };

  const handleInlineUpdate = (updated: SessionEntry) => {
    onChange(
      safeSessions.map(s => (s.id === updated.id ? updated : s)),
      currentSessionId
    );
  };

  const activeSession =
    safeSessions.find(s => s.id === (activeId ?? currentSessionId)) ?? null;

  return {
    safeSessions,
    stats,
    filteredSessions,
    searchQuery,
    setSearchQuery,
    editingSession,
    setEditingSession,
    activeId,
    setActiveId,
    activeSession,
    handleNew,
    handleSelect,
    handleDelete,
    handleSave,
    handleInlineUpdate,
  };
}

interface SessionListBodyProps {
  stats: ReturnType<typeof getSessionStats>;
  hasSessions: boolean;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  filteredSessions: SessionEntry[];
  currentId: string | null;
  onSelect: (session: SessionEntry) => void;
  onDelete: (id: string) => void;
}

function SessionListBody({
  stats,
  hasSessions,
  searchQuery,
  onSearchQueryChange,
  filteredSessions,
  currentId,
  onSelect,
  onDelete,
}: SessionListBodyProps) {
  return (
    <div className="space-y-4">
      <SessionStatsRow stats={stats} />
      {hasSessions ? (
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            className="pl-8"
          />
        </div>
      ) : null}
      {filteredSessions.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
          {searchQuery.trim()
            ? 'No sessions match your search'
            : 'No sessions recorded yet'}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredSessions.map(session => (
            <SessionCard
              key={session.id}
              session={session}
              isCurrent={session.id === currentId}
              onSelect={() => onSelect(session)}
              onDelete={() => onDelete(session.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface EmbeddedSessionTrackerProps {
  stats: ReturnType<typeof getSessionStats>;
  hideToolbar: boolean;
  onNew: () => void;
  hasSessions: boolean;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  filteredSessions: SessionEntry[];
  currentId: string | null;
  onSelect: (session: SessionEntry) => void;
  onDelete: (id: string) => void;
  activeSession: SessionEntry | null;
  onInlineUpdate: (updated: SessionEntry) => void;
  onBack: () => void;
}

function EmbeddedSessionTracker({
  stats,
  hideToolbar,
  onNew,
  hasSessions,
  searchQuery,
  onSearchQueryChange,
  filteredSessions,
  currentId,
  onSelect,
  onDelete,
  activeSession,
  onInlineUpdate,
  onBack,
}: EmbeddedSessionTrackerProps) {
  const list = (
    <>
      {hasSessions ? (
        <div className="relative shrink-0">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2" />
          <Input
            placeholder="Search…"
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            className="h-7 pl-7 text-xs"
          />
        </div>
      ) : null}
      {filteredSessions.length === 0 ? (
        <div className="notes-studio-empty text-muted-foreground rounded-md border border-dashed p-3 text-center text-xs">
          {searchQuery.trim()
            ? 'No sessions match your search'
            : 'No sessions yet.'}
        </div>
      ) : (
        <div className="space-y-0.5">
          {filteredSessions.map(session => (
            <SessionCard
              key={session.id}
              session={session}
              isCurrent={session.id === currentId}
              onSelect={() => onSelect(session)}
              onDelete={() => onDelete(session.id)}
              compact={hideToolbar}
            />
          ))}
        </div>
      )}
    </>
  );

  const editor = activeSession ? (
    <NotesStudioEditorPane
      onBack={onBack}
      onDelete={() => onDelete(activeSession.id)}
    >
      <SessionEditor
        session={activeSession}
        onChange={onInlineUpdate}
        compact={hideToolbar}
      />
    </NotesStudioEditorPane>
  ) : (
    <NotesStudioEmptyHint>
      Select a session or create a new one.
    </NotesStudioEmptyHint>
  );

  return (
    <div className="sheet-session-tracker-embedded flex min-h-0 flex-1 flex-col overflow-hidden">
      {!hideToolbar ? (
        <div className="flex items-center justify-between gap-2">
          <SessionStatsRow stats={stats} />
          <Button type="button" size="sm" onClick={onNew}>
            <Plus className="mr-1 h-4 w-4" />
            New
          </Button>
        </div>
      ) : null}
      <NotesStudioSplit
        list={list}
        editor={editor}
        listHidden={!!activeSession}
        editorHidden={!activeSession}
      />
    </div>
  );
}

interface SessionEditDialogProps {
  editingSession: SessionEntry | null;
  onClose: () => void;
  onSave: () => void;
  onSessionChange: (session: SessionEntry) => void;
}

function SessionEditDialog({
  editingSession,
  onClose,
  onSave,
  onSessionChange,
}: SessionEditDialogProps) {
  return (
    <Dialog open={editingSession !== null} onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-full w-full flex-col overflow-hidden sm:h-auto sm:max-h-[90vh] sm:w-[98vw] sm:max-w-4xl"
      >
        <DialogHeader>
          <DialogTitle>
            {editingSession && `Session ${editingSession.number}`}
          </DialogTitle>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-1">
          {editingSession ? (
            <SessionEditor
              session={editingSession}
              onChange={onSessionChange}
            />
          ) : null}
        </div>
        <DialogFooter className="shrink-0 border-t pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SessionTracker({
  sessions,
  currentSessionId,
  onChange,
  embedded = false,
  hideToolbar = false,
  onNewReady,
}: SessionTrackerProps) {
  const useInlineEdit = embedded;
  const shell = useSheetShellClasses('max-h-[28rem] overflow-hidden');
  const {
    safeSessions,
    stats,
    filteredSessions,
    searchQuery,
    setSearchQuery,
    editingSession,
    setEditingSession,
    activeId,
    setActiveId,
    activeSession,
    handleNew,
    handleSelect,
    handleDelete,
    handleSave,
    handleInlineUpdate,
  } = useSessionTrackerState({
    sessions,
    currentSessionId,
    onChange,
    useInlineEdit,
    hideToolbar,
    onNewReady,
  });

  if (useInlineEdit) {
    return (
      <EmbeddedSessionTracker
        stats={stats}
        hideToolbar={hideToolbar}
        onNew={handleNew}
        hasSessions={safeSessions.length > 0}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        filteredSessions={filteredSessions}
        currentId={activeId ?? currentSessionId}
        onSelect={handleSelect}
        onDelete={handleDelete}
        activeSession={activeSession}
        onInlineUpdate={handleInlineUpdate}
        onBack={() => setActiveId(null)}
      />
    );
  }

  return (
    <>
      <section className={embedded ? undefined : shell.shell}>
        {!embedded ? (
          <div className={cn(shell.header, 'gap-2')}>
            <div className="flex items-center gap-2">
              <BookOpen className="size-5" />
              <h3 className={shell.title}>Session Log</h3>
            </div>
            <Button size="sm" onClick={handleNew}>
              <Plus className="mr-1 h-4 w-4" />
              New Session
            </Button>
          </div>
        ) : (
          <div className="mb-3 flex items-center justify-between gap-2">
            <SessionStatsRow stats={stats} />
            <Button size="sm" onClick={handleNew}>
              <Plus className="mr-1 h-4 w-4" />
              New
            </Button>
          </div>
        )}

        <div
          className={cn(
            embedded ? undefined : shell.body,
            'space-y-4 overflow-y-auto'
          )}
        >
          <SessionListBody
            stats={stats}
            hasSessions={safeSessions.length > 0}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            filteredSessions={filteredSessions}
            currentId={currentSessionId}
            onSelect={handleSelect}
            onDelete={handleDelete}
          />
        </div>
      </section>

      <SessionEditDialog
        editingSession={editingSession}
        onClose={() => setEditingSession(null)}
        onSave={handleSave}
        onSessionChange={setEditingSession}
      />
    </>
  );
}
