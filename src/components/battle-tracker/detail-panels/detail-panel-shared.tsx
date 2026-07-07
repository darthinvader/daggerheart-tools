/**
 * Battle tracker detail panel — shared bits.
 *
 * `NotesField` is used by character, adversary, and environment details.
 */
import { ScrollText } from 'lucide-react';

export function NotesField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium">
        <ScrollText className="text-muted-foreground size-4" />
        Notes
      </label>
      <textarea
        className="bg-background border-muted-foreground/20 focus:border-primary/50 w-full rounded-lg border-2 p-3 text-sm transition-colors"
        rows={3}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Add combat notes, status effects, tactics..."
      />
    </div>
  );
}
