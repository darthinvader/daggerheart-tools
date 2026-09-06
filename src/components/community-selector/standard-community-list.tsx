import { Home } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  PickDetailPanel,
  PickDetailPlaceholder,
  PickSplitPane,
} from '@/components/shared/pick-split-pane/pick-split-pane';
import { SearchInput } from '@/components/shared/search-input/search-input';
import { useHomebrewForCharacter } from '@/features/homebrew/use-homebrew-query';
import type { HomebrewCommunity as HomebrewCommunityContent } from '@/lib/schemas/homebrew';
import type { Community } from '@/lib/schemas/identity';
import { COMMUNITIES } from '@/lib/schemas/identity';

import { CommunityDetail, CommunityRow } from './community-card';

interface StandardCommunityListProps {
  selectedCommunity: Community | null;
  onSelect: (community: Community) => void;
  campaignId?: string;
  /** Starter creation hides homebrew so new players only see SRD options. */
  includeHomebrew?: boolean;
}

/**
 * Convert homebrew community content to standard Community format
 */
function homebrewToCommunity(homebrew: HomebrewCommunityContent): Community {
  return {
    name: `${homebrew.content.name} (Homebrew)`,
    description: homebrew.content.description,
    commonTraits: homebrew.content.commonTraits,
    feature: {
      name: homebrew.content.feature.name,
      description: homebrew.content.feature.description,
    },
  };
}

export function StandardCommunityList({
  selectedCommunity,
  onSelect,
  campaignId,
  includeHomebrew = true,
}: StandardCommunityListProps) {
  const [search, setSearch] = useState('');

  // Fetch homebrew communities if character is in a campaign
  const { data: homebrewCommunities } = useHomebrewForCharacter(
    'community',
    campaignId,
    includeHomebrew
  );

  const allCommunities = useMemo(() => {
    const communities = [...COMMUNITIES];

    // Add homebrew communities
    if (homebrewCommunities && homebrewCommunities.length > 0) {
      for (const homebrew of homebrewCommunities) {
        if (homebrew.contentType === 'community') {
          communities.push(
            homebrewToCommunity(homebrew as HomebrewCommunityContent)
          );
        }
      }
    }

    return communities;
  }, [homebrewCommunities]);

  const filteredCommunities = useMemo(() => {
    if (!search.trim()) return allCommunities;

    const term = search.toLowerCase();
    return allCommunities.filter(
      community =>
        community.name.toLowerCase().includes(term) ||
        community.feature.name.toLowerCase().includes(term) ||
        community.description.toLowerCase().includes(term) ||
        community.commonTraits.some(trait => trait.toLowerCase().includes(term))
    );
  }, [search, allCommunities]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search communities..."
        className="shrink-0 sm:max-w-sm"
      />

      <PickSplitPane
        list={
          <div className="space-y-1.5">
            {filteredCommunities.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No communities found matching "{search}"
              </p>
            ) : (
              filteredCommunities.map(community => (
                <CommunityRow
                  key={community.name}
                  community={community}
                  isSelected={selectedCommunity?.name === community.name}
                  onSelect={onSelect}
                />
              ))
            )}
          </div>
        }
        detail={
          selectedCommunity ? (
            <PickDetailPanel key={selectedCommunity.name}>
              <CommunityDetail community={selectedCommunity} />
            </PickDetailPanel>
          ) : (
            <PickDetailPlaceholder
              icon={<Home className="size-6" />}
              title="Pick a community"
              hint="Click a community on the left to select it and read its feature here. You can switch anytime — nothing is locked in."
            />
          )
        }
      />
    </div>
  );
}
