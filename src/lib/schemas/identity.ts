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

function getAncestryPrimaryFeatures(): AncestryFeature[] {
  return ANCESTRIES.map((ancestry: Ancestry) => ancestry.primaryFeature);
}

function getAncestrySecondaryFeatures(): AncestryFeature[] {
  return ANCESTRIES.map((ancestry: Ancestry) => ancestry.secondaryFeature);
}

function getPrimaryFeatureByAncestryName(
  ancestryName: string
): AncestryFeature | undefined {
  const ancestry = getAncestryByName(ancestryName);
  return ancestry ? ancestry.primaryFeature : undefined;
}

function getSecondaryFeatureByAncestryName(
  ancestryName: string
): AncestryFeature | undefined {
  const ancestry = getAncestryByName(ancestryName);
  return ancestry ? ancestry.secondaryFeature : undefined;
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

function createAlternateMixedAncestry(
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
    primaryFeature: ancestryTwo.primaryFeature,
    secondaryFeature: ancestryOne.secondaryFeature,
  };
}

function createCustomMixedAncestry(
  name: string,
  parentAncestries: string[],
  primaryFeatureFromAncestry: string,
  secondaryFeatureFromAncestry: string
): MixedAncestry | null {
  const primaryAncestry = getAncestryByName(primaryFeatureFromAncestry);
  const secondaryAncestry = getAncestryByName(secondaryFeatureFromAncestry);

  if (!primaryAncestry || !secondaryAncestry) return null;

  return {
    name,
    parentAncestries,
    primaryFeature: primaryAncestry.primaryFeature,
    secondaryFeature: secondaryAncestry.secondaryFeature,
  };
}

function validateAncestry(ancestry: unknown): ancestry is Ancestry {
  try {
    AncestrySchema.parse(ancestry);
    return true;
  } catch {
    return false;
  }
}

function validateMixedAncestry(
  mixedAncestry: unknown
): mixedAncestry is MixedAncestry {
  try {
    MixedAncestrySchema.parse(mixedAncestry);
    return true;
  } catch {
    return false;
  }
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

function getRandomCommunityTrait(communityName: string): string | undefined {
  const community = getCommunityByName(communityName);
  if (!community) return undefined;

  const randomIndex = Math.floor(Math.random() * community.commonTraits.length);
  return community.commonTraits[randomIndex];
}

function validateCommunity(community: unknown): community is Community {
  try {
    CommunitySchema.parse(community);
    return true;
  } catch {
    return false;
  }
}
