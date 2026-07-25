/**
 * Equipment form — custom equipment, features, description, and form actions.
 */
import { Gem, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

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
import type { HomebrewCustomEquipmentContent } from '@/lib/schemas/homebrew';

interface CustomEquipmentSectionProps {
  data: HomebrewCustomEquipmentContent;
  onChange: Dispatch<SetStateAction<HomebrewCustomEquipmentContent>>;
  slotPresets: readonly { name: string; iconKey: string }[];
}

export function CustomEquipmentSection({
  data,
  onChange,
  slotPresets,
}: CustomEquipmentSectionProps) {
  const update = <K extends keyof HomebrewCustomEquipmentContent>(
    key: K,
    value: HomebrewCustomEquipmentContent[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="flex items-center gap-1.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
          <Gem className="size-3.5" aria-hidden />
        </span>
        <h3 className="text-sm leading-tight font-medium">Custom Equipment</h3>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="customName" className="text-xs">
          Name *
        </Label>
        <Input
          id="customName"
          value={data.name}
          onChange={e => update('name', e.target.value)}
          placeholder="e.g., Whispering Ring"
          required
          className="h-8"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs">Slot Type</Label>
          <Select
            value={data.slotName}
            onValueChange={v => {
              const preset = slotPresets.find(p => p.name === v);
              onChange({
                ...data,
                slotName: v,
                slotIconKey: preset?.iconKey ?? data.slotIconKey,
              });
            }}
          >
            <SelectTrigger className="h-8">
              <SelectValue placeholder="Select slot" />
            </SelectTrigger>
            <SelectContent>
              {slotPresets.map(preset => (
                <SelectItem key={preset.name} value={preset.name}>
                  {preset.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="customSlotName" className="text-xs">
            Custom Slot Name
          </Label>
          <Input
            id="customSlotName"
            value={data.slotName}
            onChange={e => update('slotName', e.target.value)}
            placeholder="e.g., Ring, Cloak, Trinket"
            className="h-8"
          />
        </div>
      </div>
    </section>
  );
}

export interface EquipmentFeatureState {
  id: string;
  name: string;
  description: string;
}

interface EquipmentFeaturesSectionProps {
  features: EquipmentFeatureState[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<EquipmentFeatureState>) => void;
}

export function EquipmentFeaturesSection({
  features,
  onAdd,
  onRemove,
  onUpdate,
}: EquipmentFeaturesSectionProps) {
  return (
    <section className="border-border/60 space-y-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Sparkles className="size-3.5" aria-hidden />
          </span>
          <h3 className="text-sm leading-tight font-medium">
            Equipment Features
          </h3>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          className="h-7 shrink-0 text-xs"
        >
          <Plus className="mr-1 size-3.5" /> Add Feature
        </Button>
      </div>

      {features.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">
          No features added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {features.map(feature => (
            <div
              key={feature.id}
              className="border-border/60 bg-muted/20 space-y-2 rounded-md border p-2.5"
            >
              <div className="flex items-start gap-1.5">
                <div className="flex-1 space-y-2">
                  <Input
                    value={feature.name}
                    onChange={e =>
                      onUpdate(feature.id, { name: e.target.value })
                    }
                    placeholder="Feature name"
                    className="h-8"
                  />
                  <Textarea
                    value={feature.description}
                    onChange={e =>
                      onUpdate(feature.id, { description: e.target.value })
                    }
                    placeholder="Feature description..."
                    rows={2}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemove(feature.id)}
                  className="text-destructive size-7"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface EquipmentDescriptionSectionProps {
  description: string;
  onChange: (description: string) => void;
}

export function EquipmentDescriptionSection({
  description,
  onChange,
}: EquipmentDescriptionSectionProps) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-sm leading-tight font-medium">Description</h3>
      <Textarea
        value={description}
        onChange={e => onChange(e.target.value)}
        placeholder="Describe the equipment's appearance, history, or special properties..."
        rows={3}
      />
    </section>
  );
}

interface EquipmentFormActionsProps {
  onCancel?: () => void;
  isSubmitting: boolean;
  isDisabled: boolean;
  equipmentType: 'weapon' | 'armor' | 'wheelchair' | 'custom';
}

export function EquipmentFormActions({
  onCancel,
  isSubmitting,
  isDisabled,
  equipmentType,
}: EquipmentFormActionsProps) {
  return (
    <>
      <Separator />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting || isDisabled}>
          {isSubmitting
            ? 'Saving...'
            : `Save ${equipmentType.charAt(0).toUpperCase()}${equipmentType.slice(1)}`}
        </Button>
      </div>
    </>
  );
}
