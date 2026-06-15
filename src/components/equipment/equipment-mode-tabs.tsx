import {
  CustomIcon,
  HomebrewIcon,
  type ModeOption,
  ModeTabs,
  StandardIcon,
} from '@/components/shared';
import { cn } from '@/lib/utils';

// 'standard' = Official SRD content
// 'homebrew' = Library homebrew (browse + create new)
export type EquipmentMode = 'standard' | 'homebrew' | 'custom';

interface EquipmentModeTabsProps {
  activeMode: EquipmentMode;
  onModeChange: (mode: EquipmentMode) => void;
  compact?: boolean;
  /** Hide legacy custom tab — kit studio uses homebrew create instead */
  hideCustom?: boolean;
}

const MODES: ModeOption<EquipmentMode>[] = [
  {
    value: 'standard',
    label: 'Standard',
    shortLabel: 'SRD',
    icon: <StandardIcon />,
  },
  {
    value: 'homebrew',
    label: 'Homebrew',
    shortLabel: 'Brew',
    icon: <HomebrewIcon />,
  },
  {
    value: 'custom',
    label: 'Custom',
    shortLabel: 'Make',
    icon: <CustomIcon />,
  },
];

export function EquipmentModeTabs({
  activeMode,
  onModeChange,
  compact,
  hideCustom = false,
}: EquipmentModeTabsProps) {
  const modes = hideCustom
    ? MODES.filter(mode => mode.value !== 'custom')
    : MODES;

  return (
    <ModeTabs
      modes={modes}
      activeMode={activeMode}
      onModeChange={onModeChange}
      compact={compact}
      className={cn(compact && 'equipment-picker-mode-tabs')}
    />
  );
}
