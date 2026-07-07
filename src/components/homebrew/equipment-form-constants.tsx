/**
 * Equipment form — shared constants, option arrays, and reusable controls.
 *
 * Consumed by the weapon / armor / wheelchair / custom section files.
 */
import { Tag, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TIERS } from '@/lib/constants';
import { CharacterTraitEnum } from '@/lib/schemas/core';

export const WEAPON_TYPES = ['Primary', 'Secondary'] as const;
export const RANGES = [
  'Melee',
  'Very Close',
  'Close',
  'Far',
  'Very Far',
] as const;
export const BURDENS = ['One-Handed', 'Two-Handed'] as const;
export const DAMAGE_TYPES = [
  { value: 'phy', label: 'Physical' },
  { value: 'mag', label: 'Magic' },
] as const;
export const DICE_TYPES = [4, 6, 8, 10, 12, 20] as const;
export const FRAME_TYPES = ['Light', 'Heavy', 'Arcane'] as const;

export const WEAPON_TYPE_OPTIONS = WEAPON_TYPES.map(t => ({
  value: t,
  label: t,
}));
export const TRAIT_OPTIONS = CharacterTraitEnum.options.map(t => ({
  value: t,
  label: t,
}));
export const RANGE_OPTIONS = RANGES.map(r => ({ value: r, label: r }));
export const BURDEN_OPTIONS = BURDENS.map(b => ({ value: b, label: b }));
export const TIER_OPTIONS = TIERS.map(t => ({ value: t, label: `Tier ${t}` }));
export const DICE_TYPE_OPTIONS = DICE_TYPES.map(d => ({
  value: String(d),
  label: `d${d}`,
}));
export const DAMAGE_TYPE_OPTIONS = DAMAGE_TYPES.map(dt => ({
  value: dt.value,
  label: dt.label,
}));

interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectFieldProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
}

export function FormSelectField({
  label,
  value,
  onValueChange,
  options,
}: FormSelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(o => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

interface TagsEditorProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  colorClass: string;
}

export function TagsEditor({ tags, onChange, colorClass }: TagsEditorProps) {
  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  const addTag = (tag: string) => {
    if (tag.trim()) {
      onChange([...tags, tag.trim()]);
    }
  };

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-1">
        <Tag className="size-3" /> Tags
      </Label>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <Badge
            key={index}
            variant="secondary"
            className={`gap-1 border-${colorClass}/50 bg-${colorClass}/20`}
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Add a tag..."
          onKeyDown={e => {
            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
              e.preventDefault();
              addTag(e.currentTarget.value);
              e.currentTarget.value = '';
            }
          }}
        />
      </div>
      <p className="text-muted-foreground text-xs">Press Enter to add a tag</p>
    </div>
  );
}
