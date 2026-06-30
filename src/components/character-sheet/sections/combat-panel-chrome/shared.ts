import { GalleryHorizontal, LayoutGrid, List } from 'lucide-react';

import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import {
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
  type CombatPanelAccent,
  CombatPanelAccentSchema,
  type CombatPanelListLayout,
} from '@/lib/character-sheet/combat-grid-prefs';

export const ACCENT_OPTIONS = CombatPanelAccentSchema.options;

export function formatAccentLabel(accent: CombatPanelAccent): string {
  return accent.charAt(0).toUpperCase() + accent.slice(1);
}

export type ChromeColorKey =
  | 'accent'
  | 'border'
  | 'titleBg'
  | 'contentBg'
  | 'itemAccent'
  | 'itemBg';

export type ChromeHexKey =
  | 'accentHex'
  | 'borderHex'
  | 'titleBgHex'
  | 'contentBgHex'
  | 'itemAccentHex'
  | 'itemBgHex';

export const CHROME_COLOR_FIELDS: Array<{
  key: ChromeColorKey;
  hexKey: ChromeHexKey;
  label: string;
  hint: string;
  itemsOnly?: boolean;
}> = [
  {
    key: 'accent',
    hexKey: 'accentHex',
    label: 'Header stripe',
    hint: 'Thin colored bar on the left edge of the panel title',
  },
  {
    key: 'border',
    hexKey: 'borderHex',
    label: 'Panel outline',
    hint: 'Edge around the whole subsection card',
  },
  {
    key: 'titleBg',
    hexKey: 'titleBgHex',
    label: 'Title bar',
    hint: 'Background behind the panel name and controls',
  },
  {
    key: 'contentBg',
    hexKey: 'contentBgHex',
    label: 'Body area',
    hint: 'Background inside the panel below the title',
  },
  {
    key: 'itemAccent',
    hexKey: 'itemAccentHex',
    label: 'List stripe',
    hint: 'Left accent bar on each row or card. Set separately from the title bar — Default follows the header stripe.',
    itemsOnly: true,
  },
  {
    key: 'itemBg',
    hexKey: 'itemBgHex',
    label: 'List row fill',
    hint: 'Background fill behind each card, chip, or row in this panel',
    itemsOnly: true,
  },
];

export const LIST_LAYOUT_OPTIONS: Array<{
  id: CombatPanelListLayout;
  label: string;
  hint: string;
  icon: typeof LayoutGrid;
}> = [
  {
    id: 'auto',
    label: 'Auto',
    hint: 'Responsive card grid (2×2, etc.)',
    icon: LayoutGrid,
  },
  {
    id: 'row',
    label: 'Row',
    hint: 'One horizontal strip — scroll sideways',
    icon: GalleryHorizontal,
  },
  {
    id: 'column',
    label: 'Column',
    hint: 'One vertical stack — scroll down',
    icon: List,
  },
];

export function resolveChromeFieldPreset(
  field: ChromeColorKey,
  value: Partial<CombatGridPanelChromeEntry>,
  chromeDefaults?: Partial<CombatGridChromeDefaults>
): CombatPanelAccent {
  return (value[field] ??
    chromeDefaults?.[field] ??
    'default') as CombatPanelAccent;
}

export function resolveChromeFieldHex(
  field: ChromeHexKey,
  value: Partial<CombatGridPanelChromeEntry>,
  chromeDefaults?: Partial<CombatGridChromeDefaults>
): string | undefined {
  return value[field] ?? chromeDefaults?.[field];
}

export type { CombatPanelId };
