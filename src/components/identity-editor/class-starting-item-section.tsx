import { Package } from 'lucide-react';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getClassByName } from '@/lib/data/classes/lookup';

interface ClassStartingItemSectionProps {
  className: string | undefined;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  embedded?: boolean;
}

export function ClassStartingItemSection({
  className,
  value,
  onChange,
  readOnly = false,
  embedded = false,
}: ClassStartingItemSectionProps) {
  const gameClass = className ? getClassByName(className) : undefined;
  const options = gameClass?.classItems ?? [];

  if (options.length === 0) return null;

  if (readOnly) {
    return (
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Package className="text-muted-foreground size-4" aria-hidden />
          <h4 className="text-sm font-medium">Class Starting Item</h4>
        </div>
        <p className="text-sm">{value || '—'}</p>
      </div>
    );
  }

  return (
    <div className={embedded ? 'identity-form-block' : 'space-y-2'}>
      {!embedded ? (
        <div className="flex items-center gap-2">
          <Package className="text-muted-foreground size-4" aria-hidden />
          <Label htmlFor="class-starting-item">Class Starting Item</Label>
        </div>
      ) : (
        <Label htmlFor="class-starting-item" className="identity-form-subhead">
          Class starting item
        </Label>
      )}
      <Select value={value || undefined} onValueChange={v => onChange?.(v)}>
        <SelectTrigger id="class-starting-item">
          <SelectValue placeholder="Choose your narrative starting item…" />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="identity-edit-footnote">
        Flavor item from your class — mechanics stay the same regardless of
        description.
      </p>
    </div>
  );
}
