import type { CharacterSectionId } from '@/lib/character-sheet/sections';
import type { ShopSettings } from '@/lib/schemas/campaign';

import type { useCharacterSheetWithApi } from './use-character-sheet-api';

export type CharacterSheetState = ReturnType<
  typeof useCharacterSheetWithApi
>['state'];
export type CharacterSheetHandlers = ReturnType<
  typeof useCharacterSheetWithApi
>['handlers'];

export interface TabProps {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  isHydrated?: boolean;
  pushUndo?: (label: string) => void;
  shopSettings?: ShopSettings;
  campaignName?: string;
  campaignShopActive?: boolean;
  campaignId?: string;
  onSectionChange?: (section: CharacterSectionId, zone?: string) => void;
}
