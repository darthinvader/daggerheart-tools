import { z } from 'zod';

// Data sources
import { ANCESTRIES as RAW_ANCESTRIES } from '../data/characters/ancestries';
import { COMMUNITIES as RAW_COMMUNITIES } from '../data/characters/communities';
import { FeatureStatModifiersSchema, NameDescriptionSchema } from './core';

// =============================
// Ancestry
// =============================

const AncestryFeatureSchema = z.object({
  ...NameDescriptionSchema.shape,
  // Preserve explicit type used by callers to distinguish features
  type: z.enum(['primary', 'secondary']),
  // Optional explicit modifiers for auto-calculation
  modifiers: FeatureStatModifiersSchema.optional(),
});

export const AncestrySchema = z.object({
  name: z.string(),
  description: z.string(),
  heightRange: z.string(),
  lifespan: z.string(),
  physicalCharacteristics: z.array(z.string()),
  primaryFeature: AncestryFeatureSchema,
  secondaryFeature: AncestryFeatureSchema,
});

const MixedAncestrySchema = z.object({
  name: z.string(),
  parentAncestries: z.array(z.string()),
  primaryFeature: AncestryFeatureSchema,
  secondaryFeature: AncestryFeatureSchema,
});

export type AncestryFeature = z.infer<typeof AncestryFeatureSchema>;
export type Ancestry = z.infer<typeof AncestrySchema>;
export type MixedAncestry = z.infer<typeof MixedAncestrySchema>;

// 'standard' = Official content
// 'mixed' = Mix features from standard ancestries
// 'homebrew' = Campaign-linked homebrew content
// 'custom' = Player-created custom content on the fly
export type AncestryMode = 'standard' | 'mixed' | 'homebrew' | 'custom';

// Homebrew uses same shape as Ancestry but represents user-created content
export type HomebrewAncestry = Ancestry;

// Custom ancestry type (same as homebrew but created on the fly)
export type CustomAncestry = Ancestry;

// Discriminated union for ancestry selection state
export type AncestrySelection =
  | {
      mode: 'standard';
      ancestry: Ancestry;
      disabledFeatures?: string[];
    }
  | {
      mode: 'mixed';
      mixedAncestry: MixedAncestry;
      disabledFeatures?: string[];
    }
  | {
      mode: 'homebrew';
      homebrew: HomebrewAncestry;
      homebrewContentId?: string;
      disabledFeatures?: string[];
    }
  | {
      mode: 'custom';
      custom: CustomAncestry;
      disabledFeatures?: string[];
    }
  | null;

export const ANCESTRIES = RAW_ANCESTRIES as Ancestry[];

export function getAncestryByName(name: string): Ancestry | undefined {
  return ANCESTRIES.find(
    (ancestry: Ancestry) => ancestry.name.toLowerCase() === name.toLowerCase()
  );
}

// Mixed ancestry creators
export function createMixedAncestry(
  name: string,
  ancestryOneName: string,
  ancestryTwoName: string
): MixedAncestry | null {
  const ancestryOne = getAncestryByName(ancestryOneName);
  const ancestryTwo = getAncestryByName(ancestryTwoName);

  if (!ancestryOne || !ancestryTwo) return null;

  return {
    name,
    parentAncestries: [ancestryOneName, ancestryTwoName],
    primaryFeature: ancestryOne.primaryFeature,
    secondaryFeature: ancestryTwo.secondaryFeature,
  };
}

// =============================
// Community
// =============================

const CommunityFeatureSchema = z.object({
  ...NameDescriptionSchema.shape,
  // Optional explicit modifiers for auto-calculation
  modifiers: FeatureStatModifiersSchema.optional(),
});

export const CommunitySchema = z.object({
  name: z.string(),
  description: z.string(),
  commonTraits: z.array(z.string()),
  feature: CommunityFeatureSchema,
});

export type CommunityFeature = z.infer<typeof CommunityFeatureSchema>;
export type Community = z.infer<typeof CommunitySchema>;

// 'standard' = Official content
// 'homebrew' = Campaign-linked homebrew content
// 'custom' = Player-created custom content on the fly
export type CommunityMode = 'standard' | 'homebrew' | 'custom';

export type HomebrewCommunity = Community;
export type CustomCommunity = Community;

export type CommunitySelection =
  | {
      mode: 'standard';
      community: Community;
      disabledFeatures?: string[];
    }
  | {
      mode: 'homebrew';
      homebrew: HomebrewCommunity;
      homebrewContentId?: string;
      disabledFeatures?: string[];
    }
  | {
      mode: 'custom';
      custom: CustomCommunity;
      disabledFeatures?: string[];
    }
  | null;

export const COMMUNITIES = RAW_COMMUNITIES as Community[];

export function getCommunityByName(name: string): Community | undefined {
  return COMMUNITIES.find(
    (community: Community) =>
      community.name.toLowerCase() === name.toLowerCase()
  );
}
