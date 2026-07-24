import { StickyNote } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn, copyToClipboard } from '@/lib/utils';

import { GmToolCard } from './gm-tool-card';
import { useGmToolSurface } from './gm-tool-surface-context';

export function QuickNotesCard() {
  const [notes, setNotes] = useState('');
  const fillPanel = useGmToolSurface() === 'grid';

  return (
    <GmToolCard
      id="quick-notes"
      title="Quick Notes"
      hint="Scratch pad for mid-session notes"
      icon={StickyNote}
      iconClassName="text-yellow-500"
      className={cn(fillPanel && 'flex flex-col')}
    >
      {notes.length > 0 && (
        <div className="mb-2 flex shrink-0 justify-end">
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground h-6 text-xs"
            onClick={() => {
              copyToClipboard(notes, 'Notes copied!');
            }}
          >
            Copy
          </Button>
        </div>
      )}
      <Textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Jot down notes during your session..."
        className={cn(
          'min-h-20 text-sm',
          fillPanel ? 'min-h-0 flex-1 resize-none' : 'resize-y'
        )}
      />
      <p className="text-muted-foreground mt-1 shrink-0 text-right text-[10px]">
        {notes.length} chars · Not saved
      </p>
    </GmToolCard>
  );
}
