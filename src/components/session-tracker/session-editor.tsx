import { Plus, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import type { SessionEntry } from './types';

function toDateTimeLocalValue(isoString: string): string {
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function NotableEventsEditor({
  events,
  onAdd,
  onUpdate,
  onRemove,
  compact = false,
}: {
  events: string[];
  onAdd: () => void;
  onUpdate: (index: number, value: string) => void;
  onRemove: (index: number) => void;
  compact?: boolean;
}) {
  return (
    <div className={cn(compact ? 'space-y-1' : 'space-y-2')}>
      <div className="flex items-center justify-between gap-2">
        <Label className={compact ? 'sr-only' : undefined}>Events</Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAdd}
          className={compact ? 'h-7 px-2 text-xs' : undefined}
        >
          <Plus className={cn('mr-1', compact ? 'size-3' : 'h-4 w-4')} />
          Add
        </Button>
      </div>
      <div className="space-y-1">
        {events.map((event, i) => (
          <div key={i} className="flex gap-1">
            <Input
              value={event}
              onChange={e => onUpdate(i, e.target.value)}
              placeholder="What happened?"
              className={compact ? 'h-7 text-xs' : undefined}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={compact ? 'size-7' : undefined}
              onClick={() => onRemove(i)}
            >
              <X className={compact ? 'size-3' : 'h-4 w-4'} />
            </Button>
          </div>
        ))}
        {events.length === 0 ? (
          <p className="text-muted-foreground text-xs">No events recorded</p>
        ) : null}
      </div>
    </div>
  );
}

interface SessionEditorProps {
  session: SessionEntry;
  onChange: (session: SessionEntry) => void;
  compact?: boolean;
}

export function SessionEditor({
  session,
  onChange,
  compact = false,
}: SessionEditorProps) {
  const handleChange = <K extends keyof SessionEntry>(
    key: K,
    value: SessionEntry[K]
  ) => {
    onChange({ ...session, [key]: value });
  };

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col',
        compact ? 'gap-1.5' : 'gap-4'
      )}
    >
      <div
        className={cn(
          'grid shrink-0 gap-1.5',
          compact ? 'sm:grid-cols-2' : 'gap-4 sm:grid-cols-2'
        )}
      >
        <div className="space-y-0.5">
          <Label
            htmlFor="session-title"
            className={compact ? 'sr-only' : undefined}
          >
            Title
          </Label>
          <Input
            id="session-title"
            value={session.title ?? ''}
            onChange={e => handleChange('title', e.target.value || undefined)}
            placeholder={compact ? 'Title…' : 'Optional title'}
            className={compact ? 'h-7 text-xs' : undefined}
          />
        </div>
        <div className="space-y-0.5">
          <Label
            htmlFor="session-date"
            className={compact ? 'sr-only' : undefined}
          >
            Date
          </Label>
          <Input
            id="session-date"
            type="datetime-local"
            value={toDateTimeLocalValue(session.date)}
            onChange={e =>
              handleChange('date', new Date(e.target.value).toISOString())
            }
            className={compact ? 'h-7 text-xs' : undefined}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col space-y-0.5">
        <Label
          htmlFor="session-summary"
          className={compact ? 'sr-only' : undefined}
        >
          Summary
        </Label>
        <Textarea
          id="session-summary"
          value={session.summary ?? ''}
          onChange={e => handleChange('summary', e.target.value || undefined)}
          placeholder="What happened?"
          className={cn(
            'min-h-0 flex-1 resize-none',
            compact ? 'text-xs' : 'min-h-24 sm:min-h-32'
          )}
          rows={compact ? 2 : 5}
        />
      </div>

      <NotableEventsEditor
        events={session.notableEvents}
        compact={compact}
        onAdd={() =>
          handleChange('notableEvents', [...session.notableEvents, ''])
        }
        onUpdate={(index, value) => {
          const events = [...session.notableEvents];
          events[index] = value;
          handleChange('notableEvents', events);
        }}
        onRemove={index =>
          handleChange(
            'notableEvents',
            session.notableEvents.filter((_, i) => i !== index)
          )
        }
      />
    </div>
  );
}
