/**
 * Feature modifiers — ancestry + community source collectors.
 *
 * Handles standard / mixed / homebrew ancestry modes and standard /
 * homebrew community modes, honoring `disabledFeatures`.
 */
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';

import { resolveModifiers } from './modifier-ops';
import { type ModifierContext, type PushSource } from './types';

export function collectAncestrySources(
  ancestry: AncestrySelection | null | undefined,
  context: ModifierContext,
  pushSource: PushSource
) {
  if (!ancestry) return;
  const disabledFeatures = new Set(ancestry.disabledFeatures ?? []);

  if (ancestry.mode === 'standard' && ancestry.ancestry) {
    pushSource({
      type: 'ancestry-feature',
      sourceName: ancestry.ancestry.name,
      detail: ancestry.ancestry.primaryFeature.name,
      modifiers: resolveModifiers(ancestry.ancestry.primaryFeature, context),
      disabled: disabledFeatures.has(ancestry.ancestry.primaryFeature.name),
    });
    pushSource({
      type: 'ancestry-feature',
      sourceName: ancestry.ancestry.name,
      detail: ancestry.ancestry.secondaryFeature.name,
      modifiers: resolveModifiers(ancestry.ancestry.secondaryFeature, context),
      disabled: disabledFeatures.has(ancestry.ancestry.secondaryFeature.name),
    });
  }
  if (ancestry.mode === 'mixed' && ancestry.mixedAncestry) {
    pushSource({
      type: 'ancestry-feature',
      sourceName: ancestry.mixedAncestry.name,
      detail: ancestry.mixedAncestry.primaryFeature.name,
      modifiers: resolveModifiers(
        ancestry.mixedAncestry.primaryFeature,
        context
      ),
      disabled: disabledFeatures.has(
        ancestry.mixedAncestry.primaryFeature.name
      ),
    });
    pushSource({
      type: 'ancestry-feature',
      sourceName: ancestry.mixedAncestry.name,
      detail: ancestry.mixedAncestry.secondaryFeature.name,
      modifiers: resolveModifiers(
        ancestry.mixedAncestry.secondaryFeature,
        context
      ),
      disabled: disabledFeatures.has(
        ancestry.mixedAncestry.secondaryFeature.name
      ),
    });
  }
  if (ancestry.mode === 'homebrew' && ancestry.homebrew) {
    pushSource({
      type: 'ancestry-feature',
      sourceName: ancestry.homebrew.name,
      detail: ancestry.homebrew.primaryFeature.name,
      modifiers: resolveModifiers(ancestry.homebrew.primaryFeature, context),
      disabled: disabledFeatures.has(ancestry.homebrew.primaryFeature.name),
    });
    pushSource({
      type: 'ancestry-feature',
      sourceName: ancestry.homebrew.name,
      detail: ancestry.homebrew.secondaryFeature.name,
      modifiers: resolveModifiers(ancestry.homebrew.secondaryFeature, context),
      disabled: disabledFeatures.has(ancestry.homebrew.secondaryFeature.name),
    });
  }
}

export function collectCommunitySources(
  community: CommunitySelection | null | undefined,
  context: ModifierContext,
  pushSource: PushSource
) {
  if (!community) return;
  const disabledFeatures = new Set(community.disabledFeatures ?? []);

  if (community.mode === 'standard' && community.community) {
    pushSource({
      type: 'community-feature',
      sourceName: community.community.name,
      detail: community.community.feature.name,
      modifiers: resolveModifiers(community.community.feature, context),
      disabled: disabledFeatures.has(community.community.feature.name),
    });
  }
  if (community.mode === 'homebrew' && community.homebrew) {
    pushSource({
      type: 'community-feature',
      sourceName: community.homebrew.name,
      detail: community.homebrew.feature.name,
      modifiers: resolveModifiers(community.homebrew.feature, context),
      disabled: disabledFeatures.has(community.homebrew.feature.name),
    });
  }
}
