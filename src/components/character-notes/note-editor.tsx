import { useCallback, useEffect, useRef, useState } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { NOTE_CATEGORIES } from './constants';
import type { CharacterNote, NoteCategory } from './types';

function useDebouncedSync(
  value: string,
  resetKey: string,
  commit: (next: string) => void,
  delay = 300
) {
  const [local, setLocal] = useState(value);
  const [prevKey, setPrevKey] = useState(resetKey);
  const valueRef = useRef(value);

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setLocal(value);
  }

  useEffect(() => {
    valueRef.current = value;
  });

  useEffect(() => {
    if (local === valueRef.current) return;
    const timer = setTimeout(() => commit(local), delay);
    return () => clearTimeout(timer);
  }, [local, commit, delay]);

  return [local, setLocal] as const;
}

interface NoteEditorProps {
  note: CharacterNote;
  onChange: (note: CharacterNote) => void;
  compact?: boolean;
}

export function NoteEditor({
  note,
  onChange,
  compact = false,
}: NoteEditorProps) {
  const noteRef = useRef(note);
  useEffect(() => {
    noteRef.current = note;
  });

  const commitTitle = useCallback(
    (next: string) => {
      onChange({
        ...noteRef.current,
        title: next,
        updatedAt: new Date().toISOString(),
      });
    },
    [onChange]
  );
  const commitContent = useCallback(
    (next: string) => {
      onChange({
        ...noteRef.current,
        content: next,
        updatedAt: new Date().toISOString(),
      });
    },
    [onChange]
  );

  const [localTitle, setLocalTitle] = useDebouncedSync(
    note.title,
    `${note.id}:title`,
    commitTitle
  );
  const [localContent, setLocalContent] = useDebouncedSync(
    note.content,
    `${note.id}:content`,
    commitContent
  );

  const handleChange = <K extends keyof CharacterNote>(
    key: K,
    value: CharacterNote[K]
  ) => {
    onChange({
      ...note,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col',
        compact ? 'gap-1.5' : 'gap-4'
      )}
    >
      <div className={cn('flex shrink-0 gap-1.5', compact ? 'flex-col' : '')}>
        <div className="min-w-0 flex-1">
          <Label htmlFor="note-title" className="sr-only">
            Title
          </Label>
          <Input
            id="note-title"
            placeholder="Title…"
            value={localTitle}
            onChange={e => setLocalTitle(e.target.value)}
            className={cn(
              compact ? 'h-7 text-xs font-medium' : 'text-lg font-medium'
            )}
          />
        </div>
        <Select
          value={note.category}
          onValueChange={v => handleChange('category', v as NoteCategory)}
        >
          <SelectTrigger
            className={cn(compact ? 'h-7 w-full text-xs' : 'w-35')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {NOTE_CATEGORIES.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <Label htmlFor="note-content" className="sr-only">
          Content
        </Label>
        <Textarea
          id="note-content"
          placeholder="Write here…"
          value={localContent}
          onChange={e => setLocalContent(e.target.value)}
          className={cn(
            'min-h-0 flex-1 resize-none',
            compact ? 'text-xs' : 'min-h-50'
          )}
        />
      </div>

      {!compact ? (
        <p className="text-muted-foreground shrink-0 text-xs">
          Last updated: {new Date(note.updatedAt).toLocaleString()}
        </p>
      ) : null}
    </div>
  );
}
