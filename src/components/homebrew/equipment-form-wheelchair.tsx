/**
 * Equipment form — combat wheelchair section.
 *
 * Includes the wheelchair-specific damage sub-section and the feature
 * suggestions / selected-features sub-section.
 */
import { Accessibility, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import { StatModifiersEditor } from '@/components/equipment/stat-modifiers-editor';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { CharacterTraitEnum } from '@/lib/schemas/core';
import type { HomebrewWheelchairContent } from '@/lib/schemas/homebrew';

import {
  BURDENS,
  DAMAGE_TYPES,
  DICE_TYPES,
  FRAME_TYPES,
  RANGES,
  TagsEditor,
  WEAPON_TYPES,
} from './equipment-form-constants';

// Predefined wheelchair features from official combat wheelchairs
const WHEELCHAIR_FEATURE_SUGGESTIONS = [
  'Enhanced Mobility',
  'Ramming Charge',
  'Defensive Positioning',
  'Quick Deploy',
  'Terrain Adaptation',
  'Shield Mount',
  'Weapon Rack',
  'Arcane Focus Mount',
  'Stabilized Platform',
  'All-Terrain Wheels',
  'Folding Frame',
  'Reinforced Frame',
] as const;

interface WheelchairSectionProps {
  data: HomebrewWheelchairContent;
  onChange: Dispatch<SetStateAction<HomebrewWheelchairContent>>;
}

export function WheelchairSection({ data, onChange }: WheelchairSectionProps) {
  const update = <K extends keyof HomebrewWheelchairContent>(
    key: K,
    value: HomebrewWheelchairContent[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateDamage = <K extends keyof HomebrewWheelchairContent['damage']>(
    key: K,
    value: HomebrewWheelchairContent['damage'][K]
  ) => {
    onChange({ ...data, damage: { ...data.damage, [key]: value } });
  };

  const addWheelchairFeature = (feature: string) => {
    update('wheelchairFeatures', [...(data.wheelchairFeatures ?? []), feature]);
  };

  const removeWheelchairFeature = (index: number) => {
    update(
      'wheelchairFeatures',
      (data.wheelchairFeatures ?? []).filter((_, i) => i !== index)
    );
  };

  return (
    <section className="space-y-4 rounded-lg border border-violet-500/30 bg-violet-500/10 p-4">
      <h3 className="flex items-center gap-2 font-semibold">
        <Accessibility className="size-4 text-violet-500" /> Combat Wheelchair
        Details
      </h3>

      <div className="space-y-2">
        <Label htmlFor="wheelchairName">Name *</Label>
        <Input
          id="wheelchairName"
          value={data.name}
          onChange={e => update('name', e.target.value)}
          placeholder="e.g., Stormrider Chair"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Frame Type *</Label>
          <Select
            value={data.frameType}
            onValueChange={v =>
              update('frameType', v as 'Light' | 'Heavy' | 'Arcane')
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FRAME_TYPES.map(t => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Weapon Type *</Label>
          <Select value={data.type} onValueChange={v => update('type', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WEAPON_TYPES.map(t => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Burden *</Label>
          <Select value={data.burden} onValueChange={v => update('burden', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BURDENS.map(b => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Trait *</Label>
          <Select value={data.trait} onValueChange={v => update('trait', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CharacterTraitEnum.options.map(trait => (
                <SelectItem key={trait} value={trait}>
                  {trait}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Range *</Label>
          <Select value={data.range} onValueChange={v => update('range', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map(r => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      <WheelchairDamageSection damage={data.damage} onUpdate={updateDamage} />

      <Separator />

      <WheelchairFeaturesSection
        features={data.wheelchairFeatures}
        onAdd={addWheelchairFeature}
        onRemove={removeWheelchairFeature}
      />

      <Separator />

      <div className="space-y-2">
        <Label htmlFor="wheelchairDescription">Description</Label>
        <Textarea
          id="wheelchairDescription"
          value={data.description ?? ''}
          onChange={e => update('description', e.target.value)}
          placeholder="Optional description of the wheelchair..."
          className="min-h-20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="wheelchairDomainAffinity">Domain Affinity</Label>
        <Input
          id="wheelchairDomainAffinity"
          value={data.domainAffinity ?? ''}
          onChange={e => update('domainAffinity', e.target.value)}
          placeholder="e.g., Arcana, Blade, etc."
        />
        <p className="text-muted-foreground text-xs">
          Optional domain that this wheelchair has affinity with
        </p>
      </div>

      <Separator />

      <TagsEditor
        tags={data.tags ?? []}
        onChange={tags => update('tags', tags)}
        colorClass="violet-500"
      />

      <Separator />

      <h4 className="font-medium">Stat Modifiers</h4>
      <p className="text-muted-foreground text-sm">
        Define bonuses this wheelchair provides to character stats
      </p>
      <StatModifiersEditor
        value={data.statModifiers}
        onChange={mods => update('statModifiers', mods)}
        showRolls={true}
        showThresholds={false}
      />
    </section>
  );
}

interface WheelchairDamageSectionProps {
  damage: HomebrewWheelchairContent['damage'];
  onUpdate: <K extends keyof HomebrewWheelchairContent['damage']>(
    key: K,
    value: HomebrewWheelchairContent['damage'][K]
  ) => void;
}

function WheelchairDamageSection({
  damage,
  onUpdate,
}: WheelchairDamageSectionProps) {
  return (
    <>
      <h4 className="font-medium">Damage</h4>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="space-y-2">
          <Label>Dice Count</Label>
          <Input
            type="number"
            min={1}
            value={damage.count}
            onChange={e => onUpdate('count', parseInt(e.target.value, 10) || 1)}
          />
        </div>

        <div className="space-y-2">
          <Label>Dice Type</Label>
          <Select
            value={String(damage.diceType)}
            onValueChange={v => onUpdate('diceType', parseInt(v, 10))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DICE_TYPES.map(d => (
                <SelectItem key={d} value={String(d)}>
                  d{d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Modifier</Label>
          <Input
            type="number"
            value={damage.modifier}
            onChange={e =>
              onUpdate('modifier', parseInt(e.target.value, 10) || 0)
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={damage.type} onValueChange={v => onUpdate('type', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DAMAGE_TYPES.map(dt => (
                <SelectItem key={dt.value} value={dt.value}>
                  {dt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
}

interface WheelchairFeaturesSectionProps {
  features: string[];
  onAdd: (feature: string) => void;
  onRemove: (index: number) => void;
}

function WheelchairFeaturesSection({
  features,
  onAdd,
  onRemove,
}: WheelchairFeaturesSectionProps) {
  return (
    <div className="space-y-3">
      <h4 className="flex items-center gap-2 font-medium">
        <Sparkles className="size-4 text-violet-500" /> Wheelchair Features
      </h4>
      <p className="text-muted-foreground text-sm">
        Special mobility and combat features unique to this wheelchair.
      </p>

      {/* Quick-add suggestions */}
      <div className="flex flex-wrap gap-1">
        {WHEELCHAIR_FEATURE_SUGGESTIONS.filter(f => !features.includes(f))
          .slice(0, 8)
          .map(feature => (
            <Button
              key={feature}
              type="button"
              variant="outline"
              size="sm"
              className="h-7 border-violet-500/30 text-xs hover:bg-violet-500/20"
              onClick={() => onAdd(feature)}
            >
              <Plus className="mr-1 size-3" /> {feature}
            </Button>
          ))}
      </div>

      {/* Selected features */}
      <div className="flex flex-wrap gap-2">
        {features.map((feature, index) => (
          <Badge
            key={index}
            variant="secondary"
            className="gap-1 border-violet-500/50 bg-violet-500/20"
          >
            {feature}
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
