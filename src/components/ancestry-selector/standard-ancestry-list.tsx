import { Users } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  PickDetailPanel,
  PickDetailPlaceholder,
  PickSplitPane,
} from '@/components/shared/pick-split-pane/pick-split-pane';
import { SearchInput } from '@/components/shared/search-input/search-input';
import { useHomebrewForCharacter } from '@/features/homebrew/use-homebrew-query';
import type { HomebrewAncestry as HomebrewAncestryContent } from '@/lib/schemas/homebrew';
import type { Ancestry } from '@/lib/schemas/identity';
import { ANCESTRIES } from '@/lib/schemas/identity';

import { AncestryDetail, AncestryRow } from './ancestry-card';

interface StandardAncestryListProps {
  selectedAncestry: Ancestry | null;
  onSelect: (ancestry: Ancestry) => void;
  campaignId?: string;
  /** Starter creation hides homebrew so new players only see SRD options. */
  includeHomebrew?: boolean;
}

/**
 * Convert homebrew ancestry content to standard Ancestry format
 */
function homebrewToAncestry(homebrew: HomebrewAncestryContent): Ancestry {
  return {
    name: `${homebrew.content.name} (Homebrew)`,
    description: homebrew.content.description,
    heightRange: homebrew.content.heightRange,
    lifespan: homebrew.content.lifespan,
    physicalCharacteristics: homebrew.content.physicalCharacteristics,
    primaryFeature: {
      name: homebrew.content.primaryFeature.name,
      description: homebrew.content.primaryFeature.description,
      type: 'primary',
    },
    secondaryFeature: {
      name: homebrew.content.secondaryFeature.name,
      description: homebrew.content.secondaryFeature.description,
      type: 'secondary',
    },
  };
}

export function StandardAncestryList({
  selectedAncestry,
  onSelect,
  campaignId,
  includeHomebrew = true,
}: StandardAncestryListProps) {
  const [search, setSearch] = useState('');

  // Fetch homebrew ancestries if character is in a campaign
  const { data: homebrewAncestries } = useHomebrewForCharacter(
    'ancestry',
    campaignId,
    includeHomebrew
  );

  const allAncestries = useMemo(() => {
    const ancestries = [...ANCESTRIES];

    // Add homebrew ancestries
    if (homebrewAncestries && homebrewAncestries.length > 0) {
      for (const homebrew of homebrewAncestries) {
        if (homebrew.contentType === 'ancestry') {
          ancestries.push(
            homebrewToAncestry(homebrew as HomebrewAncestryContent)
          );
        }
      }
    }

    return ancestries;
  }, [homebrewAncestries]);

  const filteredAncestries = useMemo(() => {
    if (!search.trim()) return allAncestries;

    const term = search.toLowerCase();
    return allAncestries.filter(
      ancestry =>
        ancestry.name.toLowerCase().includes(term) ||
        ancestry.primaryFeature.name.toLowerCase().includes(term) ||
        ancestry.secondaryFeature.name.toLowerCase().includes(term) ||
        ancestry.description.toLowerCase().includes(term)
    );
  }, [search, allAncestries]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search ancestries..."
        className="shrink-0 sm:max-w-sm"
      />

      <PickSplitPane
        list={
          <div className="space-y-1.5">
            {filteredAncestries.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No ancestries found matching "{search}"
              </p>
            ) : (
              filteredAncestries.map(ancestry => (
                <AncestryRow
                  key={ancestry.name}
                  ancestry={ancestry}
                  isSelected={selectedAncestry?.name === ancestry.name}
                  onSelect={onSelect}
                />
              ))
            )}
          </div>
        }
        detail={
          selectedAncestry ? (
            <PickDetailPanel key={selectedAncestry.name}>
              <AncestryDetail ancestry={selectedAncestry} />
            </PickDetailPanel>
          ) : (
            <PickDetailPlaceholder
              icon={<Users className="size-6" />}
              title="Pick an ancestry"
              hint="Click an ancestry on the left to select it and read its features here. You can switch anytime — nothing is locked in."
            />
          )
        }
      />
    </div>
  );
}
