import {
  DetailBody,
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { PickListRow } from '@/components/shared/pick-split-pane/pick-split-pane';
import type { Community } from '@/lib/schemas/identity';
import { cn } from '@/lib/utils';

import { getCommunityColors, getCommunityIcon } from './community-config';

interface CommunityRowProps {
  community: Community;
  isSelected: boolean;
  onSelect: (community: Community) => void;
}

/** Compact list row — click selects and focuses the detail panel. */
export function CommunityRow({
  community,
  isSelected,
  onSelect,
}: CommunityRowProps) {
  const colors = getCommunityColors(community.name);
  const icon = getCommunityIcon(community.name);

  return (
    <PickListRow selected={isSelected} onClick={() => onSelect(community)}>
      <span className="flex items-center gap-1.5">
        <DynamicIcon
          icon={icon}
          className={cn('size-4 shrink-0', isSelected && colors.text)}
        />
        <span
          className={cn(
            'truncate text-sm font-medium',
            isSelected && colors.text
          )}
        >
          {community.name}
        </span>
      </span>
      <span className="text-muted-foreground block truncate text-xs">
        {community.feature.name}
      </span>
      <span className="mt-1 flex flex-wrap gap-1">
        {community.commonTraits.slice(0, 3).map(trait => (
          <MetaBadge
            key={trait}
            compact
            variant="outline"
            className="normal-case"
          >
            {trait}
          </MetaBadge>
        ))}
        {community.commonTraits.length > 3 && (
          <span className="text-muted-foreground self-center text-[10px]">
            +{community.commonTraits.length - 3}
          </span>
        )}
      </span>
    </PickListRow>
  );
}

/** Right-column detail for the selected community. */
export function CommunityDetail({ community }: { community: Community }) {
  const colors = getCommunityColors(community.name);
  const icon = getCommunityIcon(community.name);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <DynamicIcon icon={icon} className={cn('size-5', colors.text)} />
        <h3 className={cn('text-lg font-semibold', colors.text)}>
          {community.name}
        </h3>
      </div>
      <DetailBody>
        <DetailSection title="Overview">
          <DetailProse>{community.description}</DetailProse>
        </DetailSection>
        <DetailSection title="Community Feature">
          <div
            className={cn(
              'space-y-1 rounded-md border p-3',
              colors.border,
              colors.bg
            )}
          >
            <h4 className={cn('text-sm font-semibold', colors.text)}>
              {community.feature.name}
            </h4>
            <p
              className={cn(
                'text-xs leading-relaxed whitespace-pre-line',
                colors.accent
              )}
            >
              {community.feature.description}
            </p>
          </div>
        </DetailSection>
        {community.commonTraits.length > 0 && (
          <DetailSection title="Common Traits">
            <div className="flex flex-wrap gap-1.5">
              {community.commonTraits.map(trait => (
                <MetaBadge
                  key={trait}
                  variant="secondary"
                  className="capitalize"
                >
                  {trait}
                </MetaBadge>
              ))}
            </div>
          </DetailSection>
        )}
      </DetailBody>
    </div>
  );
}
