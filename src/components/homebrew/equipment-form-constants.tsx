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
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="h-8">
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

/**
 * Static tag-badge tone classes keyed by the Tailwind color stems callers
 * pass as `colorClass` (e.g. 'orange-500'). Tailwind v4 needs full class
 * names, so never interpolate `border-${colorClass}/30` — index this map
 * instead. Mirrors COLOR_STEM_STYLES in form-sections.tsx (module-private
 * there, so duplicated here rather than over-abstracted).
 */
const TAG_BADGE_STYLES: Record<string, string> = {
  'emerald-500': 'border-emerald-500/30 bg-emerald-500/10',
  'indigo-500': 'border-indigo-500/30 bg-indigo-500/10',
  'cyan-500': 'border-cyan-500/30 bg-cyan-500/10',
  'blue-500': 'border-blue-500/30 bg-blue-500/10',
  'violet-500': 'border-violet-500/30 bg-violet-500/10',
  'orange-500': 'border-orange-500/30 bg-orange-500/10',
};

const DEFAULT_TAG_BADGE_STYLE = 'border-border/60 bg-muted/20';

interface TagsEditorProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  /** Tailwind color stem, e.g. 'orange-500' — must be a TAG_BADGE_STYLES key. */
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
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1 text-xs">
        <Tag className="size-3" /> Tags
      </Label>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag, index) => (
          <Badge
            key={index}
            variant="secondary"
            className={`gap-1 ${TAG_BADGE_STYLES[colorClass] ?? DEFAULT_TAG_BADGE_STYLE}`}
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
      <div className="flex gap-1.5">
        <Input
          placeholder="Add a tag..."
          className="h-8"
          onKeyDown={e => {
            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
              e.preventDefault();
              addTag(e.currentTarget.value);
              e.currentTarget.value = '';
            }
          }}
        />
      </div>
      <p className="text-muted-foreground text-[11px]">
        Press Enter to add a tag
      </p>
    </div>
  );
}
