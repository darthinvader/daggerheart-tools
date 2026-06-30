import { Plus, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

import { NOTE_CATEGORIES } from './constants';
import { NoteListItem } from './note-list-item';
import type { CharacterNote, NoteCategory } from './types';

interface NotesListPanelProps {
  notes: CharacterNote[];
  selectedId: string | null;
  searchQuery: string;
  categoryFilter: NoteCategory | 'all';
  hasSelection?: boolean;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: NoteCategory | 'all') => void;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  /** Studio header owns add action — tighter list chrome */
  compact?: boolean;
}

export function NotesListPanel({
  notes,
  selectedId,
  searchQuery,
  categoryFilter,
  hasSelection,
  onSearchChange,
  onCategoryChange,
  onSelect,
  onAdd,
  onDelete,
  onTogglePin,
  compact = false,
}: NotesListPanelProps) {
  return (
    <div
      className={cn(
        'flex min-h-0 flex-col gap-1.5',
        hasSelection && !compact ? 'hidden md:flex' : 'flex',
        !compact && 'md:w-1/3 md:min-w-50 md:border-r md:pr-4'
      )}
    >
      <div className="notes-studio-filter-bar shrink-0">
        <div className="relative min-w-0 flex-1">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2" />
          <Input
            placeholder="Search…"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className={cn('h-7 pl-7 text-xs', !compact && 'h-8 pl-8')}
          />
        </div>
        <Select
          value={categoryFilter}
          onValueChange={v => onCategoryChange(v as NoteCategory | 'all')}
        >
          <SelectTrigger
            className={cn('h-7 w-[6.75rem] text-xs', !compact && 'h-8 w-28')}
          >
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {NOTE_CATEGORIES.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!compact ? (
          <Button size="icon" onClick={onAdd} className="size-8 shrink-0">
            <Plus className="size-3.5" />
          </Button>
        ) : null}
      </div>

      <div
        className={cn(
          'min-h-0 flex-1 space-y-0.5',
          compact ? '' : 'max-h-96 space-y-2 overflow-y-auto'
        )}
      >
        {notes.length === 0 ? (
          <div className="notes-studio-empty text-muted-foreground rounded-md border border-dashed p-3 text-center text-xs">
            {searchQuery || categoryFilter !== 'all'
              ? 'No matching notes'
              : 'No notes yet.'}
          </div>
        ) : (
          notes.map(note => (
            <NoteListItem
              key={note.id}
              note={note}
              isSelected={selectedId === note.id}
              onSelect={() => onSelect(note.id)}
              onDelete={() => onDelete(note.id)}
              onTogglePin={() => onTogglePin(note.id)}
              compact={compact}
            />
          ))
        )}
      </div>
    </div>
  );
}
