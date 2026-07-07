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
    <section className="space-y-4 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
      <h3 className="flex items-center gap-2 font-semibold">
        <Shield className="size-4 text-blue-500" /> Armor Details
      </h3>

      <div className="space-y-2">
        <Label htmlFor="armorName">Name *</Label>
        <Input
          id="armorName"
          value={data.name}
          onChange={e => update('name', e.target.value)}
          placeholder="e.g., Chainmail"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Base Score *</Label>
          <Input
            type="number"
            min={0}
            value={data.baseScore}
            onChange={e =>
              update('baseScore', parseInt(e.target.value, 10) || 0)
            }
          />
          <p className="text-muted-foreground text-xs">
            Added to Evasion score
          </p>
        </div>

        <div className="space-y-2">
          <Label>Major Threshold *</Label>
          <Input
            type="number"
            min={0}
            value={data.baseThresholds.major}
            onChange={e =>
              updateThreshold('major', parseInt(e.target.value, 10) || 0)
            }
          />
          <p className="text-muted-foreground text-xs">
            Major damage threshold
          </p>
        </div>

        <div className="space-y-2">
          <Label>Severe Threshold *</Label>
          <Input
            type="number"
            min={0}
            value={data.baseThresholds.severe}
            onChange={e =>
              updateThreshold('severe', parseInt(e.target.value, 10) || 0)
            }
          />
          <p className="text-muted-foreground text-xs">
            Severe damage threshold
          </p>
        </div>

        <div className="space-y-2">
          <Label>Tier *</Label>
          <Select value={data.tier} onValueChange={v => update('tier', v)}>
            <SelectTrigger>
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

      <div className="space-y-2">
        <Label htmlFor="armorDescription">Description</Label>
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

      <h4 className="font-medium">Stat Modifiers</h4>
      <p className="text-muted-foreground text-sm">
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
