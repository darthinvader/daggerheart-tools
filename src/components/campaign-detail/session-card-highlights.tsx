import { Lightbulb, Plus, Users, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SessionHighlightsSectionProps {
  highlights: string[];
  highlightInput: string;
  onInputChange: (value: string) => void;
  onAddHighlight: () => void;
  onRemoveHighlight: (index: number) => void;
}

export function SessionHighlightsSection({
  highlights,
  highlightInput,
  onInputChange,
  onAddHighlight,
  onRemoveHighlight,
}: SessionHighlightsSectionProps) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-xs">
        <Lightbulb className="h-3 w-3 text-yellow-500" />
        Key Highlights
      </Label>
      <div className="flex flex-wrap gap-2">
        {highlights.map((highlight, idx) => (
          <Badge key={idx} variant="outline" className="gap-1 pr-1">
            {highlight}
            <button
              type="button"
              onClick={() => onRemoveHighlight(idx)}
              className="hover:bg-muted ml-1 rounded-full p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={highlightInput}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAddHighlight();
            }
          }}
          placeholder="Add a highlight..."
          className="flex-1"
        />
        <Button variant="outline" size="icon" onClick={onAddHighlight}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

interface SessionPlayerNotesSectionProps {
  playerNotes: Array<{ playerName: string; note: string }> | undefined;
}

export function SessionPlayerNotesSection({
  playerNotes,
}: SessionPlayerNotesSectionProps) {
  if (!playerNotes?.length) return null;

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-xs">
        <Users className="h-3 w-3" />
        Player Notes
      </Label>
      <div className="space-y-2">
        {playerNotes.map((pn, i) => (
          <Card key={i} className="bg-muted/50">
            <CardContent className="py-2">
              <div className="text-muted-foreground text-xs">
                {pn.playerName}
              </div>
              <p className="text-sm">{pn.note}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
