import { Axe, Sword } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import {
  CustomIcon,
  HomebrewIcon,
  StandardIcon,
} from '@/components/shared/icons/emoji-icons';
import { ModeTabs } from '@/components/shared/mode-tabs/mode-tabs';
import {
  ALL_PRIMARY_WEAPONS,
  ALL_SECONDARY_WEAPONS,
  ALL_STANDARD_ARMOR,
} from '@/lib/data/equipment';
import type { Gold } from '@/lib/schemas/character-state';
import type {
  PrimaryWeapon,
  SecondaryWeapon,
  StandardArmor,
} from '@/lib/schemas/equipment';

import { EquipmentSection } from '../equipment-section';
import {
  patchEquipStandardArmor,
  patchEquipStandardPrimary,
  patchEquipStandardSecondary,
} from '../equipment-slot-equip';
import type { EquipmentMode, EquipmentState } from '../equipment-types';
import { HomebrewArmorForm } from '../homebrew-armor-form';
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

type StandardGearSlot = 'primary' | 'secondary' | 'armor';

type WeaponSlot = 'primary' | 'secondary';

interface SlotShellProps {
  studio?: boolean;
  children: ReactNode;
}

function SlotShell({ studio = true, children }: SlotShellProps) {
  if (!studio) {
    return (
      <div className="flex min-h-0 flex-1 flex-col space-y-4">{children}</div>
    );
  }

  return (
    <div className="equipment-slot-studio flex min-h-0 flex-1 flex-col gap-1.5">
      {children}
    </div>
  );
}

const WEAPON_SLOT_CONFIG = {
  primary: {
    title: 'Primary Weapons',
    items: ALL_PRIMARY_WEAPONS,
    patch: patchEquipStandardPrimary,
    weaponType: 'Primary' as const,
    emptyMessage: 'No homebrew primary weapons found.',
    icon: Sword,
  },
  secondary: {
    title: 'Secondary Weapons',
    items: ALL_SECONDARY_WEAPONS,
    patch: patchEquipStandardSecondary,
    weaponType: 'Secondary' as const,
    emptyMessage: 'No homebrew secondary weapons found.',
    icon: Axe,
  },
} satisfies Record<
  WeaponSlot,
  {
    title: string;
    items: PrimaryWeapon[] | SecondaryWeapon[];
    patch: (
      item: PrimaryWeapon | SecondaryWeapon | null
    ) => Partial<EquipmentState>;
    weaponType: 'Primary' | 'Secondary';
    emptyMessage: string;
    icon: ComponentType<{ className?: string }>;
  }
>;

export interface StandardGearSlotSectionProps {
  slot: StandardGearSlot;
  mode: EquipmentMode;
  onModeChange: (mode: EquipmentMode) => void;
  allowedTiers?: string[];
  campaignId?: string;
  studio?: boolean;
  commitPatch?: (updates: Partial<EquipmentState>, close?: boolean) => void;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
  weapon?: PrimaryWeapon | SecondaryWeapon | null;
  onWeaponChange?: (weapon: PrimaryWeapon | SecondaryWeapon | null) => void;
  homebrewWeapon?: Partial<PrimaryWeapon | SecondaryWeapon>;
  onHomebrewWeaponChange?: (
    value: Partial<PrimaryWeapon | SecondaryWeapon>
  ) => void;
  armor?: StandardArmor | null;
  onArmorChange?: (armor: StandardArmor | null) => void;
  homebrewArmor?: Partial<StandardArmor>;
  onHomebrewArmorChange?: (value: Partial<StandardArmor>) => void;
  /** Hide homebrew/custom mode tabs (starter creation = SRD gear only). */
  standardOnly?: boolean;
}

export function StandardGearSlotSection(props: StandardGearSlotSectionProps) {
  if (props.slot === 'armor') return <ArmorSlotSection {...props} />;
  return <WeaponSlotSection {...props} />;
}

function ArmorSlotSection({
  mode,
  onModeChange,
  allowedTiers,
  campaignId,
  studio,
  commitPatch,
  goldDisplay,
  armor,
  onArmorChange,
  homebrewArmor,
  onHomebrewArmorChange,
  standardOnly = false,
}: StandardGearSlotSectionProps) {
  const effectiveMode: EquipmentMode = standardOnly ? 'standard' : mode;
  const modes = standardOnly ? STANDARD_ONLY_MODES : EQUIPMENT_MODES;
  const pickStandard = (item: StandardArmor | null) => {
    if (studio && commitPatch) {
      commitPatch(patchEquipStandardArmor(item), item !== null);
      return;
    }
    onArmorChange?.(item);
  };

  if (studio) {
    return (
      <SlotShell studio>
        <EquipmentSection
          title="Armor"
          items={ALL_STANDARD_ARMOR}
          selectedItem={armor ?? null}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          studio
          pickerKind="armor"
          goldDisplay={goldDisplay}
        />
      </SlotShell>
    );
  }

  return (
    <SlotShell studio={false}>
      <ModeTabs
        modes={modes}
        activeMode={effectiveMode}
        onModeChange={onModeChange}
      />
      {effectiveMode === 'custom' ? (
        <HomebrewArmorForm
          value={homebrewArmor ?? {}}
          onChange={value => onHomebrewArmorChange?.(value)}
        />
      ) : effectiveMode === 'homebrew' ? (
        <HomebrewEquipmentBrowser<StandardArmor>
          equipmentType="armor"
          campaignId={campaignId}
          selectedItem={armor ?? null}
          onSelect={(item, _contentId) => onArmorChange?.(item)}
          emptyMessage="No homebrew armor found."
        />
      ) : (
        <EquipmentSection
          title="Armor"
          items={ALL_STANDARD_ARMOR}
          selectedItem={armor ?? null}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          pickerKind="armor"
          goldDisplay={goldDisplay}
        />
      )}
    </SlotShell>
  );
}

function WeaponSlotSection({
  slot,
  mode,
  onModeChange,
  allowedTiers,
  campaignId,
  studio,
  commitPatch,
  goldDisplay,
  weapon,
  onWeaponChange,
  homebrewWeapon,
  onHomebrewWeaponChange,
  standardOnly = false,
}: StandardGearSlotSectionProps) {
  const config = WEAPON_SLOT_CONFIG[slot as WeaponSlot];
  const effectiveMode: EquipmentMode = standardOnly ? 'standard' : mode;
  const modes = standardOnly ? STANDARD_ONLY_MODES : EQUIPMENT_MODES;
  const pickStandard = (item: PrimaryWeapon | SecondaryWeapon | null) => {
    if (studio && commitPatch) {
      commitPatch(config.patch(item), item !== null);
      return;
    }
    onWeaponChange?.(item);
  };

  if (studio) {
    return (
      <SlotShell studio>
        <EquipmentSection
          title={config.title}
          items={config.items}
          selectedItem={weapon ?? null}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          studio
          pickerKind="weapon"
          goldDisplay={goldDisplay}
        />
      </SlotShell>
    );
  }

  return (
    <SlotShell studio={false}>
      <ModeTabs
        modes={modes}
        activeMode={effectiveMode}
        onModeChange={onModeChange}
      />
      {effectiveMode === 'custom' ? (
        <HomebrewWeaponForm
          weaponType={config.weaponType}
          value={homebrewWeapon ?? {}}
          onChange={value => onHomebrewWeaponChange?.(value)}
        />
      ) : effectiveMode === 'homebrew' ? (
        <HomebrewEquipmentBrowser<PrimaryWeapon | SecondaryWeapon>
          equipmentType="weapon"
          campaignId={campaignId}
          selectedItem={weapon ?? null}
          onSelect={(item, _contentId) => onWeaponChange?.(item)}
          emptyMessage={config.emptyMessage}
        />
      ) : (
        <EquipmentSection
          title={config.title}
          items={config.items}
          selectedItem={weapon ?? null}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          pickerKind="weapon"
          goldDisplay={goldDisplay}
        />
      )}
    </SlotShell>
  );
}
