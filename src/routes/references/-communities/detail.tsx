import {
  DetailBody,
  DetailProse,
  DetailSection,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';

import { communityAccents, defaultAccent } from './constants';
import type { Community } from './helpers';

export function CommunityDetail({ community }: { community: Community }) {
  const accent = communityAccents[community.name] ?? defaultAccent;

  return (
    <DetailBody>
      <DetailSection title="Overview">
        <DetailProse>{community.description}</DetailProse>
      </DetailSection>

      <DetailSection title="Common traits">
        <div className="flex flex-wrap gap-1.5">
          {community.commonTraits.map((trait, idx) => (
            <Badge
              key={idx}
              variant="outline"
              className={`capitalize ${accent.bg} ${accent.text} ${accent.border}`}
            >
              {trait}
            </Badge>
          ))}
        </div>
      </DetailSection>

      <DetailSection title="Community feature">
        <p className="text-sm font-semibold">{community.feature.name}</p>
        <DetailProse>{community.feature.description}</DetailProse>
      </DetailSection>
    </DetailBody>
  );
}
