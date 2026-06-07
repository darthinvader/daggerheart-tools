import {
  DetailBody,
  DetailList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getEnvironmentTypeTooltip,
  getTierValueHint,
  HINT,
  MetaBadge,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';
import { tierColors } from '@/lib/utils/tier-colors';

import { typeColors } from './constants';
import {
  type EnvironmentItem,
  formatDifficulty,
  formatFeature,
} from './helpers';

export function EnvironmentDetailMeta({
  environment,
}: {
  environment: EnvironmentItem;
}) {
  return (
    <DetailMeta>
      <MetaBadge
        hint={getTierValueHint(environment.tier)}
        variant="outline"
        className={tierColors[environment.tier]}
      >
        Tier {environment.tier}
      </MetaBadge>
      <MetaBadge
        hint={getEnvironmentTypeTooltip(environment.type)}
        variant="outline"
        className={typeColors[environment.type]}
      >
        {environment.type}
      </MetaBadge>
    </DetailMeta>
  );
}

export function EnvironmentDetail({
  environment,
  compare = false,
}: {
  environment: EnvironmentItem;
  compare?: boolean;
}) {
  const statsSection = (
    <DetailSection title="Scene stats" compare={compare}>
      <DetailStatGrid compare={compare}>
        <DetailStat
          label="Difficulty"
          value={formatDifficulty(environment.difficulty)}
          hint={HINT.difficulty}
          valueHint={`PCs need ${formatDifficulty(environment.difficulty)}+ on 2d12 + trait action rolls to overcome challenges here.`}
          compare={compare}
        />
        <DetailStat
          label="Impulses"
          value={environment.impulses.length}
          hint={HINT.impulses}
          valueHint={`${environment.impulses.length} impulse${environment.impulses.length === 1 ? '' : 's'} — see list below for what pushes this scene forward.`}
          compare={compare}
        />
      </DetailStatGrid>
      {environment.potentialAdversaries.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {environment.potentialAdversaries.map((a, i) => (
            <Badge key={i} variant="outline" className="text-xs">
              {a}
            </Badge>
          ))}
        </div>
      )}
    </DetailSection>
  );

  const impulsesSection =
    environment.impulses.length > 0 ? (
      <DetailSection title="Impulses" compare={compare}>
        <DetailList items={environment.impulses} />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Impulses" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  const featuresSection =
    environment.features.length > 0 ? (
      <DetailSection title="Features" compare={compare}>
        <DetailList
          items={environment.features.map(feature => formatFeature(feature))}
        />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Features" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  return (
    <DetailBody>
      {compare ? (
        <>
          {statsSection}
          <DetailSection title="Overview" compare={compare}>
            <DetailProse>{environment.description}</DetailProse>
          </DetailSection>
          {impulsesSection}
          {featuresSection}
        </>
      ) : (
        <>
          <DetailSection title="Overview">
            <DetailProse>{environment.description}</DetailProse>
          </DetailSection>
          {statsSection}
          {impulsesSection}
          {featuresSection}
        </>
      )}
    </DetailBody>
  );
}
