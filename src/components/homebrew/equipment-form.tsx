/**
 * Homebrew Equipment Form
 *
 * Form for creating and editing homebrew weapons, armor, and combat wheelchairs.
 * Uses discriminated union (weapon | armor | wheelchair) per schema.
 */
import { Accessibility, Gem, Shield, Sword } from 'lucide-react';
import { useCallback } from 'react';

import { SLOT_PRESETS } from '@/components/equipment/constants';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { lintKeyTermFields } from '@/lib/homebrew/key-terms-lint';
import type { HomebrewEquipment } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

type EquipmentCategory = 'weapon' | 'armor' | 'wheelchair' | 'custom';

import {
  ArmorSection,
  CustomEquipmentSection,
  EquipmentDescriptionSection,
  EquipmentFeaturesSection,
  EquipmentFormActions,
  WeaponSection,
  WheelchairSection,
} from './equipment-form-sections';
import { GuidancePanel } from './guidance-panel';
import { useEquipmentFormState } from './use-equipment-form-state';

/** Export the equipment content type for external use */
export type EquipmentFormData = HomebrewEquipment['content'];

interface EquipmentFormProps {
  initialData?: EquipmentFormData;
  /** Called on form submit (dialog mode) */
  onSubmit?: (data: EquipmentFormData) => void;
  /** Called on cancel (dialog mode) */
  onCancel?: () => void;
  /** Called on every change (inline mode) */
  onChange?: (data: EquipmentFormData) => void;
  isSubmitting?: boolean;
  /** Show submit/cancel buttons (default: true, set false for inline mode) */
  showActions?: boolean;
  /** Lock to a specific equipment type (hides tabs) */
  lockedType?: EquipmentCategory;
  /** Kept for caller compatibility; no longer affects rendering */
  compact?: boolean;
  /** Kit studio — tighter spacing inside worn-gear accordion */
  studio?: boolean;
}

export function EquipmentForm({
  initialData,
  onSubmit,
  onCancel,
  onChange,
  isSubmitting = false,
  showActions = true,
  lockedType,
  studio = false,
}: EquipmentFormProps) {
  // Use consolidated hook for all state management
  const {
    equipmentType,
    handleTypeChange,
    weaponData,
    setWeaponData,
    armorData,
    setArmorData,
    wheelchairData,
    setWheelchairData,
    customData,
    setCustomData,
    features,
    addFeature,
    removeFeature,
    updateFeature,
    handleDescriptionChange,
    currentDescription,
    isSubmitDisabled,
    currentData,
  } = useEquipmentFormState({ initialData, onChange, lockedType });

  const handleTabChange = useCallback(
    (value: string) => handleTypeChange(value as EquipmentCategory),
    [handleTypeChange]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (onSubmit) {
        onSubmit(currentData);
      }
    },
    [onSubmit, currentData]
  );

  // Live SRD terminology lint over description + feature texts
  const termIssues = lintKeyTermFields({
    Description: currentDescription,
    ...Object.fromEntries(
      features.map((f, i) => [`Feature ${i + 1}`, `${f.name} ${f.description}`])
    ),
  });

  // Form content rendered at natural height (host dialog/panel scrolls)
  const formContent = (
    <div className={cn(studio ? 'space-y-3' : 'space-y-4')}>
      {/* Design guidance — hidden in the worn-gear studio accordion */}
      {!studio && (
        <GuidancePanel contentType="equipment" termIssues={termIssues} />
      )}

      {/* Equipment Type Tabs - hidden when lockedType is set */}
      <Tabs value={equipmentType} onValueChange={handleTabChange}>
        {!lockedType && (
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="weapon" className="gap-2">
              <Sword className="size-4" /> Weapon
            </TabsTrigger>
            <TabsTrigger value="armor" className="gap-2">
              <Shield className="size-4" /> Armor
            </TabsTrigger>
            <TabsTrigger value="wheelchair" className="gap-2">
              <Accessibility className="size-4" /> Wheelchair
            </TabsTrigger>
            <TabsTrigger value="custom" className="gap-2">
              <Gem className="size-4" /> Custom
            </TabsTrigger>
          </TabsList>
        )}

        {/* Weapon Form */}
        <TabsContent
          value="weapon"
          className={lockedType ? '' : 'mt-3 space-y-4'}
        >
          <WeaponSection data={weaponData} onChange={setWeaponData} />
        </TabsContent>

        {/* Armor Form */}
        <TabsContent value="armor" className="mt-3 space-y-4">
          <ArmorSection data={armorData} onChange={setArmorData} />
        </TabsContent>

        {/* Combat Wheelchair Form */}
        <TabsContent value="wheelchair" className="mt-3 space-y-4">
          <WheelchairSection
            data={wheelchairData}
            onChange={setWheelchairData}
          />
        </TabsContent>

        {/* Custom Equipment Form */}
        <TabsContent value="custom" className="mt-3 space-y-4">
          <CustomEquipmentSection
            data={customData}
            onChange={setCustomData}
            slotPresets={SLOT_PRESETS}
          />
        </TabsContent>
      </Tabs>

      <Separator className={cn(studio && 'my-1')} />

      <EquipmentFeaturesSection
        features={features}
        onAdd={addFeature}
        onRemove={removeFeature}
        onUpdate={updateFeature}
      />

      <EquipmentDescriptionSection
        description={currentDescription}
        onChange={handleDescriptionChange}
      />
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(studio ? 'equipment-studio-form space-y-3' : 'space-y-4')}
    >
      {formContent}

      {showActions && (
        <EquipmentFormActions
          onCancel={onCancel}
          isSubmitting={isSubmitting}
          isDisabled={isSubmitDisabled}
          equipmentType={equipmentType}
        />
      )}
    </form>
  );
}
