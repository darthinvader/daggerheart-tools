import type { CharacterSheetState } from '@/components/character-sheet/types';

export interface CharacterIdentitySummary {
  className?: string;
  subclassName?: string;
  ancestryName?: string;
  communityName?: string;
  /** Dot-separated single line for compact headers */
  heritageLine: string;
}

function ancestryName(
  ancestry: CharacterSheetState['ancestry']
): string | undefined {
  if (!ancestry) return undefined;
  switch (ancestry.mode) {
    case 'standard':
      return ancestry.ancestry?.name;
    case 'mixed':
      return ancestry.mixedAncestry?.name;
    case 'homebrew':
      return ancestry.homebrew?.name;
    case 'custom':
      return ancestry.custom?.name;
  }
}

function communityName(
  community: CharacterSheetState['community']
): string | undefined {
  if (!community) return undefined;
  switch (community.mode) {
    case 'standard':
      return community.community?.name;
    case 'homebrew':
      return community.homebrew?.name;
    case 'custom':
      return community.custom?.name;
  }
}

export function getCharacterIdentitySummary(
  state: Pick<CharacterSheetState, 'classSelection' | 'ancestry' | 'community'>
): CharacterIdentitySummary {
  const className = state.classSelection?.className;
  const subclassName = state.classSelection?.subclassName;
  const ancestry = ancestryName(state.ancestry);
  const community = communityName(state.community);

  const heritageLine = [className, ancestry, community]
    .filter(Boolean)
    .join(' · ');

  return {
    className,
    subclassName,
    ancestryName: ancestry,
    communityName: community,
    heritageLine,
  };
}
