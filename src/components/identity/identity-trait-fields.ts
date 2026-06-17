import {
  Eye,
  Footprints,
  MessageSquareQuote,
  Palette,
  Shirt,
  Sparkles,
  Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import {
  BODY_SUGGESTIONS,
  CLOTHING_SUGGESTIONS,
  EYE_SUGGESTIONS,
  HAIR_SUGGESTIONS,
  MANNERISM_SUGGESTIONS,
  SKIN_SUGGESTIONS,
} from '@/components/identity-editor/trait-suggestions';
import type { IdentityFormValues } from '@/lib/schemas/character-state';
import type { IdentityTraitVisualKind } from '@/lib/utils/identity-trait-visuals';

export const APPEARANCE_TRAIT_ORDER = [
  'eyes',
  'hair',
  'skin',
  'body',
  'clothing',
  'mannerisms',
  'other',
] as const satisfies ReadonlyArray<
  keyof IdentityFormValues['descriptionDetails']
>;

export type AppearanceTraitKey = (typeof APPEARANCE_TRAIT_ORDER)[number];

export interface AppearanceTraitFieldMeta {
  label: string;
  Icon: LucideIcon;
  tone: string;
  visualKind: IdentityTraitVisualKind;
  placeholder: string;
  suggestions: readonly string[];
}

export const APPEARANCE_TRAIT_META: Record<
  AppearanceTraitKey,
  AppearanceTraitFieldMeta
> = {
  eyes: {
    label: 'Eyes',
    Icon: Eye,
    tone: 'eyes',
    visualKind: 'eyes',
    placeholder: 'Eye color',
    suggestions: EYE_SUGGESTIONS,
  },
  hair: {
    label: 'Hair',
    Icon: Wind,
    tone: 'hair',
    visualKind: 'hair',
    placeholder: 'Hair style',
    suggestions: HAIR_SUGGESTIONS,
  },
  skin: {
    label: 'Skin',
    Icon: Palette,
    tone: 'skin',
    visualKind: 'skin',
    placeholder: 'Skin tone',
    suggestions: SKIN_SUGGESTIONS,
  },
  body: {
    label: 'Body',
    Icon: Footprints,
    tone: 'body',
    visualKind: 'body',
    placeholder: 'Build',
    suggestions: BODY_SUGGESTIONS,
  },
  clothing: {
    label: 'Clothing',
    Icon: Shirt,
    tone: 'clothing',
    visualKind: 'clothing',
    placeholder: 'Typical attire',
    suggestions: CLOTHING_SUGGESTIONS,
  },
  mannerisms: {
    label: 'Mannerisms',
    Icon: MessageSquareQuote,
    tone: 'mannerisms',
    visualKind: 'mannerisms',
    placeholder: 'Habits',
    suggestions: MANNERISM_SUGGESTIONS,
  },
  other: {
    label: 'Other',
    Icon: Sparkles,
    tone: 'other',
    visualKind: 'other',
    placeholder: 'Other notes',
    suggestions: [],
  },
};
