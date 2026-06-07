import {
  DetailBody,
  DetailMeta,
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';

import type { Ancestry } from './helpers';

export function AncestryDetailMeta({ ancestry }: { ancestry: Ancestry }) {
  return (
    <DetailMeta>
      <MetaBadge variant="outline">{ancestry.heightRange}</MetaBadge>
      <MetaBadge variant="outline">{ancestry.lifespan}</MetaBadge>
    </DetailMeta>
  );
}

export function AncestryDetail({ ancestry }: { ancestry: Ancestry }) {
  return (
    <DetailBody>
      <DetailSection title="Overview">
        <DetailProse>{ancestry.description}</DetailProse>
      </DetailSection>

      <DetailSection title="Physical characteristics">
        <div className="flex flex-wrap gap-1.5">
          {ancestry.physicalCharacteristics.map((char, idx) => (
            <Badge key={idx} variant="outline" className="bg-muted/50">
              {char}
            </Badge>
          ))}
        </div>
      </DetailSection>

      <DetailSection
        title="Primary feature"
        className="rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-4"
      >
        <p className="text-sm font-semibold">{ancestry.primaryFeature.name}</p>
        <DetailProse>{ancestry.primaryFeature.description}</DetailProse>
      </DetailSection>

      <DetailSection
        title="Secondary feature"
        className="rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-4"
      >
        <p className="text-sm font-semibold">
          {ancestry.secondaryFeature.name}
        </p>
        <DetailProse>{ancestry.secondaryFeature.description}</DetailProse>
      </DetailSection>
    </DetailBody>
  );
}
