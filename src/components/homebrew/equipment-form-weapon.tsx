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
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="flex items-center gap-1.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-orange-500/10 text-orange-600 dark:text-orange-400">
          <Sword className="size-3.5" aria-hidden />
        </span>
        <h3 className="text-sm leading-tight font-medium">Weapon Details</h3>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="weaponName" className="text-xs">
          Name *
        </Label>
        <Input
          id="weaponName"
          value={data.name}
          onChange={handleNameChange}
          placeholder="e.g., Flamebrand"
          required
          className="h-8"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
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

      <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
        Damage
      </h4>
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="space-y-1.5">
          <Label className="text-xs">Dice Count</Label>
          <Input
            type="number"
            min={1}
            value={data.damage.count}
            onChange={handleDiceCountChange}
            className="h-8"
          />
        </div>

        <FormSelectField
          label="Dice Type"
          value={String(data.damage.diceType)}
          onValueChange={handleDiceTypeChange}
          options={DICE_TYPE_OPTIONS}
        />

        <div className="space-y-1.5">
          <Label className="text-xs">Modifier</Label>
          <Input
            type="number"
            value={data.damage.modifier}
            onChange={handleModifierChange}
            className="h-8"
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

      <div className="space-y-1.5">
        <Label htmlFor="weaponDescription" className="text-xs">
          Description
        </Label>
        <Textarea
          id="weaponDescription"
          value={data.description ?? ''}
          onChange={handleDescriptionChange}
          placeholder="Optional description of the weapon..."
          className="min-h-20"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="weaponDomainAffinity" className="text-xs">
          Domain Affinity
        </Label>
        <Input
          id="weaponDomainAffinity"
          value={data.domainAffinity ?? ''}
          onChange={handleDomainAffinityChange}
          placeholder="e.g., Arcana, Blade, etc."
          className="h-8"
        />
        <p className="text-muted-foreground text-[11px]">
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

      <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
        Stat Modifiers
      </h4>
      <p className="text-muted-foreground text-xs">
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
