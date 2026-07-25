/**
 * Equipment form — armor section.
 */
import { Shield } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import { StatModifiersEditor } from '@/components/equipment/stat-modifiers-editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { TIERS } from '@/lib/constants';
import type { HomebrewArmorContent } from '@/lib/schemas/homebrew';

import { TagsEditor } from './equipment-form-constants';

interface ArmorSectionProps {
  data: HomebrewArmorContent;
  onChange: Dispatch<SetStateAction<HomebrewArmorContent>>;
}

export function ArmorSection({ data, onChange }: ArmorSectionProps) {
  const update = <K extends keyof HomebrewArmorContent>(
    key: K,
    value: HomebrewArmorContent[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateThreshold = (key: 'major' | 'severe', value: number) => {
    onChange({
      ...data,
      baseThresholds: { ...data.baseThresholds, [key]: value },
    });
  };

  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="flex items-center gap-1.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <Shield className="size-3.5" aria-hidden />
        </span>
        <h3 className="text-sm leading-tight font-medium">Armor Details</h3>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="armorName" className="text-xs">
          Name *
        </Label>
        <Input
          id="armorName"
          value={data.name}
          onChange={e => update('name', e.target.value)}
          placeholder="e.g., Chainmail"
          required
          className="h-8"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Base Score *</Label>
          <Input
            type="number"
            min={0}
            value={data.baseScore}
            onChange={e =>
              update('baseScore', parseInt(e.target.value, 10) || 0)
            }
            className="h-8"
          />
          <p className="text-muted-foreground text-[11px]">
            Added to Evasion score
          </p>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Major Threshold *</Label>
          <Input
            type="number"
            min={0}
            value={data.baseThresholds.major}
            onChange={e =>
              updateThreshold('major', parseInt(e.target.value, 10) || 0)
            }
            className="h-8"
          />
          <p className="text-muted-foreground text-[11px]">
            Major damage threshold
          </p>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Severe Threshold *</Label>
          <Input
            type="number"
            min={0}
            value={data.baseThresholds.severe}
            onChange={e =>
              updateThreshold('severe', parseInt(e.target.value, 10) || 0)
            }
            className="h-8"
          />
          <p className="text-muted-foreground text-[11px]">
            Severe damage threshold
          </p>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Tier *</Label>
          <Select value={data.tier} onValueChange={v => update('tier', v)}>
            <SelectTrigger className="h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIERS.map(t => (
                <SelectItem key={t} value={t}>
                  Tier {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      <div className="space-y-1.5">
        <Label htmlFor="armorDescription" className="text-xs">
          Description
        </Label>
        <Textarea
          id="armorDescription"
          value={data.description ?? ''}
          onChange={e => update('description', e.target.value)}
          placeholder="Optional description of the armor..."
          className="min-h-20"
        />
      </div>

      <Separator />

      <TagsEditor
        tags={data.tags ?? []}
        onChange={tags => update('tags', tags)}
        colorClass="blue-500"
      />

      <Separator />

      <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
        Stat Modifiers
      </h4>
      <p className="text-muted-foreground text-xs">
        Define bonuses this armor provides to character stats
      </p>
      <StatModifiersEditor
        value={data.statModifiers}
        onChange={mods => update('statModifiers', mods)}
        showRolls={false}
        showThresholds={true}
      />
    </section>
  );
}
