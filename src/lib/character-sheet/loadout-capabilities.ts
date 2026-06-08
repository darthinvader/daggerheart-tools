import type { SheetSectionMode } from '@/lib/character-sheet/section-mode';

export type LoadoutCapability =
  | 'card-picker'
  | 'vault'
  | 'homebrew-edit'
  | 'remove-cards'
  | 'max-active-adjust'
  | 'vault-active-swap'
  | 'quick-swap'
  | 'tap-cards'
  | 'reorder-drag'
  | 'toggle-activation'
  | 'show-costs'
  | 'show-tapped';

const BUILD_CAPABILITIES: LoadoutCapability[] = [
  'card-picker',
  'vault',
  'homebrew-edit',
  'remove-cards',
  'max-active-adjust',
  'vault-active-swap',
  'reorder-drag',
  'toggle-activation',
  'show-costs',
];

const PLAY_CAPABILITIES: LoadoutCapability[] = [
  'vault',
  'quick-swap',
  'tap-cards',
  'reorder-drag',
  'toggle-activation',
  'show-costs',
  'show-tapped',
];

const QUICK_VIEW_CAPABILITIES: LoadoutCapability[] = [
  'show-costs',
  'show-tapped',
  'tap-cards',
  'quick-swap',
];

/** Build vs play capability matrix for domain loadout surfaces. */
export const LOADOUT_CAPABILITY_MATRIX: Record<
  SheetSectionMode | 'quick',
  LoadoutCapability[]
> = {
  build: BUILD_CAPABILITIES,
  play: PLAY_CAPABILITIES,
  quick: QUICK_VIEW_CAPABILITIES,
};

export function hasLoadoutCapability(
  surface: SheetSectionMode | 'quick',
  capability: LoadoutCapability
): boolean {
  return LOADOUT_CAPABILITY_MATRIX[surface].includes(capability);
}
