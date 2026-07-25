/**
 * Content Detail Views — adversary + environment.
 */
import {
  DetailBody,
  DetailKv,
  DetailList,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { Environment } from '@/lib/schemas/environments';

import { DetailFeatureList, formatThresholds } from './content-detail-shared';
import { roleColors, tierColors } from './homebrew-list-config';

export function AdversaryDetail({ adv }: { adv: Adversary }) {
  return (
    <DetailBody>
      {/* Meta */}
      <DetailSection title="Adversary">
        <div className="flex flex-wrap items-center gap-1.5">
          <MetaBadge
            variant="outline"
            className={tierColors[String(adv.tier)] ?? ''}
          >
            Tier {adv.tier}
          </MetaBadge>
          <MetaBadge variant="outline" className={roleColors[adv.role] ?? ''}>
            {adv.role}
          </MetaBadge>
        </div>
      </DetailSection>

      {/* Overview */}
      <DetailSection title="Overview">
        <DetailProse>{adv.description}</DetailProse>
      </DetailSection>

      {/* Motives & Tactics */}
      {adv.motivesAndTactics ? (
        <DetailSection title="Motives & Tactics">
          <DetailProse>{adv.motivesAndTactics}</DetailProse>
        </DetailSection>
      ) : null}

      {/* Core Stats */}
      <DetailSection title="Core Stats">
        <DetailStatGrid cols={4}>
          <DetailStat label="Difficulty" value={adv.difficulty} />
          <DetailStat
            label="Thresholds"
            value={formatThresholds(adv.thresholds)}
          />
          <DetailStat label="HP" value={adv.hp} />
          <DetailStat label="Stress" value={adv.stress} />
        </DetailStatGrid>
      </DetailSection>

      {/* Attack */}
      {adv.attack ? (
        <DetailSection title="Attack">
          <DetailKv>
            <span className="font-semibold tabular-nums">
              {adv.attack.modifier}
            </span>{' '}
            {adv.attack.name} · {adv.attack.range} ·{' '}
            <span className="font-medium">{adv.attack.damage}</span>
          </DetailKv>
        </DetailSection>
      ) : null}

      {/* Experiences */}
      {adv.experiences && adv.experiences.length > 0 ? (
        <DetailSection title="Experiences">
          <DetailList
            items={adv.experiences.map(exp =>
              typeof exp === 'string' ? exp : `${exp.name} +${exp.bonus}`
            )}
          />
        </DetailSection>
      ) : null}

      {/* Features */}
      {adv.features && adv.features.length > 0 ? (
        <DetailSection title="Features">
          <DetailFeatureList features={adv.features} />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}

export function EnvironmentDetail({ env }: { env: Environment }) {
  return (
    <DetailBody>
      {/* Meta */}
      <DetailSection title="Environment">
        <div className="flex flex-wrap items-center gap-1.5">
          <MetaBadge
            variant="outline"
            className={tierColors[String(env.tier)] ?? ''}
          >
            Tier {env.tier}
          </MetaBadge>
          <MetaBadge variant="outline">{env.type}</MetaBadge>
        </div>
      </DetailSection>

      {/* Overview */}
      <DetailSection title="Overview">
        <DetailProse>{env.description}</DetailProse>
      </DetailSection>

      {/* Scene Stats */}
      <DetailSection title="Scene Stats">
        <DetailStatGrid cols={2}>
          <DetailStat label="Difficulty" value={env.difficulty} />
          <DetailStat label="Type" value={env.type} />
        </DetailStatGrid>
      </DetailSection>

      {/* Impulses */}
      {env.impulses?.length > 0 ? (
        <DetailSection title="Impulses">
          <DetailList items={env.impulses} />
        </DetailSection>
      ) : null}

      {/* Potential Adversaries */}
      {env.potentialAdversaries?.length > 0 ? (
        <DetailSection title="Potential Adversaries">
          <DetailList items={env.potentialAdversaries} />
        </DetailSection>
      ) : null}

      {/* Features */}
      {env.features?.length > 0 ? (
        <DetailSection title="Features">
          <DetailFeatureList features={env.features} />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}
