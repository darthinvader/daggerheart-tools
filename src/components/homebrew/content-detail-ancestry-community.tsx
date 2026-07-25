/**
 * Content Detail Views — ancestry + community.
 */
import {
  DetailBody,
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';

interface SimpleFeature {
  name: string;
  description: string;
  type?: string;
}

function FeatureBlock({
  feature,
  tone,
}: {
  feature: SimpleFeature;
  tone: 'amber' | 'cyan' | 'teal';
}) {
  const tones = {
    amber:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    cyan: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    teal: 'border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300',
  } as const;

  return (
    <div className="bg-muted/30 rounded-lg border px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-sm font-medium">{feature.name}</span>
        <MetaBadge compact variant="outline" className={tones[tone]}>
          {feature.type ?? 'Feature'}
        </MetaBadge>
      </div>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
        {feature.description}
      </p>
    </div>
  );
}

export function AncestryDetail({ raw }: { raw: unknown }) {
  const anc = raw as {
    name: string;
    description: string;
    heightRange?: string;
    lifespan?: string;
    physicalCharacteristics?: string[];
    primaryFeature?: SimpleFeature;
    secondaryFeature?: SimpleFeature;
  };

  return (
    <DetailBody>
      {/* Overview */}
      <DetailSection title="Overview">
        <DetailProse>{anc.description}</DetailProse>
        {anc.heightRange || anc.lifespan ? (
          <div className="flex flex-wrap gap-1.5">
            {anc.heightRange && (
              <MetaBadge variant="outline">{anc.heightRange}</MetaBadge>
            )}
            {anc.lifespan && (
              <MetaBadge variant="outline">{anc.lifespan}</MetaBadge>
            )}
          </div>
        ) : null}
      </DetailSection>

      {/* Physical Characteristics */}
      {anc.physicalCharacteristics && anc.physicalCharacteristics.length > 0 ? (
        <DetailSection title="Physical Characteristics">
          <div className="flex flex-wrap gap-1.5">
            {anc.physicalCharacteristics.map((char, i) => (
              <MetaBadge key={i} variant="outline">
                {char}
              </MetaBadge>
            ))}
          </div>
        </DetailSection>
      ) : null}

      {/* Features */}
      {anc.primaryFeature ? (
        <DetailSection title="Primary Feature">
          <FeatureBlock feature={anc.primaryFeature} tone="amber" />
        </DetailSection>
      ) : null}
      {anc.secondaryFeature ? (
        <DetailSection title="Secondary Feature">
          <FeatureBlock feature={anc.secondaryFeature} tone="cyan" />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}

export function CommunityDetail({ raw }: { raw: unknown }) {
  const comm = raw as {
    name: string;
    description: string;
    commonTraits?: string[];
    feature?: { name: string; description: string };
  };

  return (
    <DetailBody>
      {/* Overview */}
      <DetailSection title="Overview">
        <DetailProse>{comm.description}</DetailProse>
      </DetailSection>

      {/* Common Traits */}
      {comm.commonTraits && comm.commonTraits.length > 0 ? (
        <DetailSection title="Common Traits">
          <div className="flex flex-wrap gap-1.5">
            {comm.commonTraits.map((trait, i) => (
              <MetaBadge
                key={i}
                variant="outline"
                className="border-teal-500/30 bg-teal-500/10 text-teal-700 capitalize dark:text-teal-300"
              >
                {trait}
              </MetaBadge>
            ))}
          </div>
        </DetailSection>
      ) : null}

      {/* Community Feature */}
      {comm.feature ? (
        <DetailSection title="Community Feature">
          <FeatureBlock feature={comm.feature} tone="teal" />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}
