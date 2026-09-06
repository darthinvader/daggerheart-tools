import {
  CustomIcon,
  HomebrewIcon,
  StandardIcon,
} from '@/components/shared/icons/emoji-icons';
import { ModeTabs } from '@/components/shared/mode-tabs/mode-tabs';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ALL_COMBAT_WHEELCHAIRS } from '@/lib/data/equipment';
import type { Gold } from '@/lib/schemas/character-state';
import type { CombatWheelchair } from '@/lib/schemas/equipment';

import { EquipmentSection } from '../equipment-section';
import { patchEquipStandardWheelchair } from '../equipment-slot-equip';
import type { EquipmentMode } from '../equipment-types';
import type { EquipmentState } from '../equipment-types';
import { HomebrewEquipmentBrowser } from '../homebrew-equipment-browser';
import { HomebrewWeaponForm } from '../homebrew-weapon-form';

const EQUIPMENT_MODES = [
  {
    value: 'standard' as const,
    label: 'Standard',
    shortLabel: 'SRD',
    icon: <StandardIcon />,
  },
  {
    value: 'homebrew' as const,
    label: 'Homebrew',
    shortLabel: 'Brew',
    icon: <HomebrewIcon />,
  },
  {
    value: 'custom' as const,
    label: 'Custom',
    shortLabel: 'Make',
    icon: <CustomIcon />,
  },
];

const STANDARD_ONLY_MODES = EQUIPMENT_MODES.filter(
  option => option.value === 'standard'
);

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
  /** Hide homebrew/custom mode tabs (starter creation = SRD gear only). */
  standardOnly?: boolean;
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
  standardOnly = false,
}: WheelchairSectionProps) {
  const effectiveMode: EquipmentMode = standardOnly ? 'standard' : mode;
  const modes = standardOnly ? STANDARD_ONLY_MODES : EQUIPMENT_MODES;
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
      items={ALL_COMBAT_WHEELCHAIRS}
      selectedItem={wheelchair}
      onSelect={pickStandard}
      allowedTiers={allowedTiers}
      studio={studio}
      pickerKind="wheelchair"
      goldDisplay={goldDisplay}
    />
  );

  if (studio) {
    return (
      <div className="equipment-slot-studio flex min-h-0 flex-1 flex-col gap-1.5">
        {srdPicker}
      </div>
    );
  }

  const wheelchairContent =
    effectiveMode === 'custom' ? (
      <HomebrewWeaponForm
        weaponType="Primary"
        value={homebrewWheelchair}
        onChange={handleHomebrewChange}
      />
    ) : effectiveMode === 'homebrew' ? (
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
      <div className="flex min-h-0 flex-1 flex-col space-y-4">
        <ModeTabs
          modes={modes}
          activeMode={effectiveMode}
          onModeChange={onModeChange}
        />
        <div className="flex items-center justify-end">{enableSwitch}</div>
        {!enabled ? <DisabledMessage /> : wheelchairContent}
      </div>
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
          <ModeTabs
            modes={modes}
            activeMode={effectiveMode}
            onModeChange={onModeChange}
          />
          {wheelchairContent}
        </>
      )}
    </div>
  );
}
