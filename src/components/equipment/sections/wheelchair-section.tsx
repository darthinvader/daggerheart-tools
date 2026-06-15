import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ALL_COMBAT_WHEELCHAIRS } from '@/lib/data/equipment';
import { Wheelchair } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import type { CombatWheelchair } from '@/lib/schemas/equipment';

import type { EquipmentState } from '../equipment-editor';
import { type EquipmentMode, EquipmentModeTabs } from '../equipment-mode-tabs';
import { EquipmentSection } from '../equipment-section';
import { patchEquipStandardWheelchair } from '../equipment-slot-equip';
import { EquipmentSlotStudio } from '../equipment-slot-studio';
import { HomebrewEquipmentBrowser } from '../homebrew-equipment-browser';
import { HomebrewWeaponForm } from '../homebrew-weapon-form';

function DisabledMessage() {
  return (
    <p className="text-muted-foreground py-4 text-center text-sm">
      Enable combat wheelchair to select one
    </p>
  );
}

interface WheelchairSectionProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  mode: EquipmentMode;
  onModeChange: (mode: EquipmentMode) => void;
  wheelchair: CombatWheelchair | null;
  onWheelchairChange: (wheelchair: CombatWheelchair | null) => void;
  homebrewWheelchair: Partial<CombatWheelchair>;
  onHomebrewChange: (value: Partial<CombatWheelchair>) => void;
  hideTitle?: boolean;
  allowedTiers?: string[];
  campaignId?: string;
  studio?: boolean;
  commitPatch?: (updates: Partial<EquipmentState>, close?: boolean) => void;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
}

export function WheelchairSection({
  enabled,
  onEnabledChange,
  mode,
  onModeChange,
  wheelchair,
  onWheelchairChange,
  homebrewWheelchair,
  onHomebrewChange,
  hideTitle = false,
  allowedTiers,
  campaignId,
  studio,
  commitPatch,
  goldDisplay,
}: WheelchairSectionProps) {
  const handleHomebrewChange = (v: Partial<CombatWheelchair>) => {
    onHomebrewChange({
      ...v,
      frameType: homebrewWheelchair.frameType ?? 'Light',
      wheelchairFeatures: homebrewWheelchair.wheelchairFeatures ?? [],
    });
  };

  const pickStandard = (item: CombatWheelchair | null) => {
    if (studio && commitPatch) {
      commitPatch(patchEquipStandardWheelchair(item), item !== null);
      return;
    }
    onWheelchairChange(item);
  };

  const enableSwitch = (
    <div className="flex items-center gap-2">
      <Label className="text-muted-foreground text-xs">Enable</Label>
      <Switch checked={enabled} onCheckedChange={onEnabledChange} />
    </div>
  );

  const srdPicker = (
    <EquipmentSection
      title="Combat Wheelchairs"
      icon={Wheelchair}
      items={ALL_COMBAT_WHEELCHAIRS}
      selectedItem={wheelchair}
      onSelect={pickStandard}
      allowedTiers={allowedTiers}
      studio={studio}
      pickerKind="wheelchair"
      stripeClass="bg-purple-500"
      goldDisplay={goldDisplay}
    />
  );

  if (studio) {
    return <EquipmentSlotStudio studio>{srdPicker}</EquipmentSlotStudio>;
  }

  const wheelchairContent =
    mode === 'custom' ? (
      <HomebrewWeaponForm
        weaponType="Primary"
        value={homebrewWheelchair}
        onChange={handleHomebrewChange}
      />
    ) : mode === 'homebrew' ? (
      <HomebrewEquipmentBrowser<CombatWheelchair>
        equipmentType="wheelchair"
        campaignId={campaignId}
        selectedItem={wheelchair}
        onSelect={(item, _contentId) => onWheelchairChange(item)}
        emptyMessage="No homebrew combat wheelchairs found."
      />
    ) : (
      srdPicker
    );

  if (hideTitle) {
    return (
      <EquipmentSlotStudio studio={false}>
        <EquipmentModeTabs activeMode={mode} onModeChange={onModeChange} />
        <div className="flex items-center justify-end">{enableSwitch}</div>
        {!enabled ? <DisabledMessage /> : wheelchairContent}
      </EquipmentSlotStudio>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-lg font-semibold">Combat Wheelchair</span>
        {enableSwitch}
      </div>
      {!enabled ? (
        <DisabledMessage />
      ) : (
        <>
          <EquipmentModeTabs activeMode={mode} onModeChange={onModeChange} />
          {wheelchairContent}
        </>
      )}
    </div>
  );
}
