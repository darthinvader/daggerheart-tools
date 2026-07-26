import { traitBadgeColors } from '@/lib/utils/reference-colors';

import type { EquipmentItem } from './types';

export const traitColors = traitBadgeColors;

export const equipmentTypeLabels: Record<EquipmentItem['type'], string> = {
  primary: 'Primary Weapon',
  secondary: 'Secondary Weapon',
  armor: 'Armor',
  wheelchair: 'Combat Wheelchair',
};
