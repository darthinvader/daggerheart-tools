/**
 * Stats heritage pickers — community picker.
 */
import { COMMUNITIES } from '@/lib/schemas/identity';
import type { CommunitySelection } from '@/lib/schemas/identity';

import { communityToReadProps } from './stats-heritage-mappers';
import { HeritagePickCatalog } from './stats-heritage-pick-flow';
import { HeritagePickTile } from './stats-heritage-pickers-tile';
import { HeritageReadPanel } from './stats-heritage-read-panel';

export function StatsCompactCommunityPicker({
  value,
  onPick,
}: {
  value: CommunitySelection | null;
  onPick: (selection: CommunitySelection) => void;
}) {
  const selectedName =
    value?.mode === 'standard' ? value.community?.name : undefined;

  return (
    <HeritagePickCatalog
      items={COMMUNITIES}
      searchPlaceholder="Search communities…"
      getSearchText={community =>
        `${community.name} ${community.feature.name} ${community.description} ${community.commonTraits.join(' ')}`
      }
      isSelected={community => selectedName === community.name}
      onChooseItem={community => onPick({ mode: 'standard', community })}
      renderDetail={community => (
        <HeritageReadPanel
          {...communityToReadProps({
            mode: 'standard',
            community,
          })}
        />
      )}
      renderTile={(community, { selected, onOpen }) => (
        <HeritagePickTile
          key={community.name}
          title={community.name}
          titleOnly
          selected={selected}
          onClick={onOpen}
        />
      )}
    />
  );
}
