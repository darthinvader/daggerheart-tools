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
    <section className="space-y-4 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-4">
      <h3 className="flex items-center gap-2 font-semibold">
        <Gem className="size-4 text-cyan-500" /> Custom Equipment
      </h3>

      <div className="space-y-2">
        <Label htmlFor="customName">Name *</Label>
        <Input
          id="customName"
          value={data.name}
          onChange={e => update('name', e.target.value)}
          placeholder="e.g., Whispering Ring"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Slot Type</Label>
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
            <SelectTrigger>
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

        <div className="space-y-2">
          <Label htmlFor="customSlotName">Custom Slot Name</Label>
          <Input
            id="customSlotName"
            value={data.slotName}
            onChange={e => update('slotName', e.target.value)}
            placeholder="e.g., Ring, Cloak, Trinket"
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
    <section className="space-y-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-4 text-emerald-500" /> Equipment Features
        </h3>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus className="mr-1 size-4" /> Add Feature
        </Button>
      </div>

      {features.length === 0 ? (
        <p className="text-muted-foreground text-sm italic">
          No features added yet.
        </p>
      ) : (
        <div className="space-y-3">
          {features.map(feature => (
            <div
              key={feature.id}
              className="bg-muted/50 space-y-2 rounded-lg border p-3"
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 space-y-2">
                  <Input
                    value={feature.name}
                    onChange={e =>
                      onUpdate(feature.id, { name: e.target.value })
                    }
                    placeholder="Feature name"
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
                  className="text-destructive"
                >
                  <Trash2 className="size-4" />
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
    <section className="space-y-4">
      <h3 className="font-semibold">Description</h3>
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
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || isDisabled}>
          {isSubmitting
            ? 'Saving...'
            : `Save ${equipmentType.charAt(0).toUpperCase()}${equipmentType.slice(1)}`}
        </Button>
      </div>
    </>
  );
}
