import { StickyNote } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { copyToClipboard } from '@/lib/utils';

import { GmToolCard } from './gm-tool-card';

export function QuickNotesCard() {
  const [notes, setNotes] = useState('');

  return (
    <GmToolCard
      id="quick-notes"
      title="Quick Notes"
      hint="Scratch pad for mid-session notes"
      icon={StickyNote}
      iconClassName="text-yellow-500"
    >
      {notes.length > 0 && (
        <div className="mb-2 flex justify-end">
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
        className="min-h-20 resize-y text-sm"
      />
      <p className="text-muted-foreground mt-1 text-right text-[10px]">
        {notes.length} chars · Not saved
      </p>
    </GmToolCard>
  );
}
