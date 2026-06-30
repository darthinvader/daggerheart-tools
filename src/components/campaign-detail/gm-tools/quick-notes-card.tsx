import { StickyNote } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { copyToClipboard } from '@/lib/utils';

export function QuickNotesCard() {
  const [notes, setNotes] = useState('');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <StickyNote className="h-4 w-4 text-yellow-500" />
            Quick Notes
          </span>
          {notes.length > 0 && (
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
          )}
        </CardTitle>
        <CardDescription>Scratch pad for mid-session notes</CardDescription>
      </CardHeader>
      <CardContent>
        <Textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Jot down notes during your session..."
          className="min-h-20 resize-y text-sm"
        />
        <p className="text-muted-foreground mt-1 text-right text-[10px]">
          {notes.length} chars · Not saved
        </p>
      </CardContent>
    </Card>
  );
}
