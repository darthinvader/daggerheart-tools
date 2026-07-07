/**
 * Equipment form — weapon section.
 */
import { Sword } from 'lucide-react';
import type { ChangeEvent, Dispatch, SetStateAction } from 'react';

import { StatModifiersEditor } from '@/components/equipment/stat-modifiers-editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import type { HomebrewWeaponContent } from '@/lib/schemas/homebrew';

import {
  BURDEN_OPTIONS,
  DAMAGE_TYPE_OPTIONS,
  DICE_TYPE_OPTIONS,
  FormSelectField,
  RANGE_OPTIONS,
  TagsEditor,
  TIER_OPTIONS,
  TRAIT_OPTIONS,
  WEAPON_TYPE_OPTIONS,
} from './equipment-form-constants';

interface WeaponSectionProps {
  data: HomebrewWeaponContent;
  onChange: Dispatch<SetStateAction<HomebrewWeaponContent>>;
}

export function WeaponSection({ data, onChange }: WeaponSectionProps) {
  const update = <K extends keyof HomebrewWeaponContent>(
    key: K,
    value: HomebrewWeaponContent[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateDamage = <K extends keyof HomebrewWeaponContent['damage']>(
    key: K,
    value: HomebrewWeaponContent['damage'][K]
  ) => {
    onChange({ ...data, damage: { ...data.damage, [key]: value } });
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    update('name', e.target.value);
  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    update('description', e.target.value);
  const handleDomainAffinityChange = (e: ChangeEvent<HTMLInputElement>) =>
    update('domainAffinity', e.target.value);
  const handleDiceCountChange = (e: ChangeEvent<HTMLInputElement>) =>
    updateDamage('count', parseInt(e.target.value, 10) || 1);
  const handleDiceTypeChange = (v: string) =>
    updateDamage('diceType', parseInt(v, 10));
  const handleModifierChange = (e: ChangeEvent<HTMLInputElement>) =>
    updateDamage('modifier', parseInt(e.target.value, 10) || 0);
  const handleTagsChange = (tags: string[]) => update('tags', tags);
  const handleStatModsChange = (mods: HomebrewWeaponContent['statModifiers']) =>
    update('statModifiers', mods);

  return (
    <section className="space-y-4 rounded-lg border border-orange-500/30 bg-orange-500/10 p-4">
      <h3 className="flex items-center gap-2 font-semibold">
        <Sword className="size-4 text-orange-500" /> Weapon Details
      </h3>

      <div className="space-y-2">
        <Label htmlFor="weaponName">Name *</Label>
        <Input
          id="weaponName"
          value={data.name}
          onChange={handleNameChange}
          placeholder="e.g., Flamebrand"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormSelectField
          label="Weapon Type *"
          value={data.type}
          onValueChange={v => update('type', v)}
          options={WEAPON_TYPE_OPTIONS}
        />
        <FormSelectField
          label="Trait *"
          value={data.trait}
          onValueChange={v => update('trait', v)}
          options={TRAIT_OPTIONS}
        />
        <FormSelectField
          label="Range *"
          value={data.range}
          onValueChange={v => update('range', v)}
          options={RANGE_OPTIONS}
        />
        <FormSelectField
          label="Burden *"
          value={data.burden}
          onValueChange={v => update('burden', v)}
          options={BURDEN_OPTIONS}
        />
        <FormSelectField
          label="Tier *"
          value={data.tier}
          onValueChange={v => update('tier', v)}
          options={TIER_OPTIONS}
        />
      </div>

      <Separator />

      <h4 className="font-medium">Damage</h4>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="space-y-2">
          <Label>Dice Count</Label>
          <Input
            type="number"
            min={1}
            value={data.damage.count}
            onChange={handleDiceCountChange}
          />
        </div>

        <FormSelectField
          label="Dice Type"
          value={String(data.damage.diceType)}
          onValueChange={handleDiceTypeChange}
          options={DICE_TYPE_OPTIONS}
        />

        <div className="space-y-2">
          <Label>Modifier</Label>
          <Input
            type="number"
            value={data.damage.modifier}
            onChange={handleModifierChange}
          />
        </div>

        <FormSelectField
          label="Type"
          value={data.damage.type}
          onValueChange={v => updateDamage('type', v)}
          options={DAMAGE_TYPE_OPTIONS}
        />
      </div>

      <Separator />

      <div className="space-y-2">
        <Label htmlFor="weaponDescription">Description</Label>
        <Textarea
          id="weaponDescription"
          value={data.description ?? ''}
          onChange={handleDescriptionChange}
          placeholder="Optional description of the weapon..."
          className="min-h-20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="weaponDomainAffinity">Domain Affinity</Label>
        <Input
          id="weaponDomainAffinity"
          value={data.domainAffinity ?? ''}
          onChange={handleDomainAffinityChange}
          placeholder="e.g., Arcana, Blade, etc."
        />
        <p className="text-muted-foreground text-xs">
          Optional domain that this weapon has affinity with
        </p>
      </div>

      <Separator />

      <TagsEditor
        tags={data.tags ?? []}
        onChange={handleTagsChange}
        colorClass="orange-500"
      />

      <Separator />

      <h4 className="font-medium">Stat Modifiers</h4>
      <p className="text-muted-foreground text-sm">
        Define bonuses this weapon provides to character stats
      </p>
      <StatModifiersEditor
        value={data.statModifiers}
        onChange={handleStatModsChange}
        showRolls={true}
        showThresholds={false}
      />
    </section>
  );
}
