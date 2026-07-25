/**
 * Content Detail Section Components
 *
 * Class/subclass sections for content-detail-views, styled with the
 * reference-detail idiom (DetailSection / DetailStat / compact blocks).
 */
import {
  DetailList,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';

import { levelColors } from './content-detail-shared';

interface ClassOverviewSectionProps {
  description: string;
  domains?: string[];
}

export function ClassOverviewSection({
  description,
  domains,
}: ClassOverviewSectionProps) {
  return (
    <DetailSection title="Overview">
      <DetailProse>{description}</DetailProse>
      {domains && domains.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {domains.map(d => (
            <MetaBadge key={d} variant="outline">
              {d}
            </MetaBadge>
          ))}
        </div>
      ) : null}
    </DetailSection>
  );
}

interface ClassBaseStatsSectionProps {
  startingHitPoints?: number;
  startingEvasion?: number;
}

export function ClassBaseStatsSection({
  startingHitPoints,
  startingEvasion,
}: ClassBaseStatsSectionProps) {
  return (
    <DetailSection title="Base Stats">
      <DetailStatGrid cols={2}>
        <DetailStat label="Hit Points" value={startingHitPoints ?? '?'} />
        <DetailStat label="Evasion" value={startingEvasion ?? '?'} />
      </DetailStatGrid>
    </DetailSection>
  );
}

interface HopeFeature {
  name: string;
  description: string;
  hopeCost: number;
}

interface ClassHopeFeatureSectionProps {
  hopeFeature: HopeFeature;
}

export function ClassHopeFeatureSection({
  hopeFeature,
}: ClassHopeFeatureSectionProps) {
  return (
    <DetailSection title="Hope Feature">
      <div className="bg-muted/30 rounded-lg border px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium">{hopeFeature.name}</span>
          <MetaBadge
            compact
            variant="outline"
            className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          >
            {hopeFeature.hopeCost} Hope
          </MetaBadge>
        </div>
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
          {hopeFeature.description}
        </p>
      </div>
    </DetailSection>
  );
}

interface ClassFeature {
  name: string;
  description: string;
  type?: string;
}

interface ClassFeaturesSectionProps {
  features: ClassFeature[];
}

export function ClassFeaturesSection({ features }: ClassFeaturesSectionProps) {
  if (!features || features.length === 0) return null;

  return (
    <DetailSection title="Class Features">
      <div className="space-y-1.5">
        {features.map((feat, i) => (
          <div key={i} className="bg-muted/30 rounded-lg border px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-medium">{feat.name}</span>
              {feat.type ? (
                <MetaBadge compact variant="outline">
                  {feat.type}
                </MetaBadge>
              ) : null}
            </div>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              {feat.description}
            </p>
          </div>
        ))}
      </div>
    </DetailSection>
  );
}

interface ClassItemsSectionProps {
  items: string[];
}

export function ClassItemsSection({ items }: ClassItemsSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <DetailSection title="Class Items">
      <DetailList items={items} />
    </DetailSection>
  );
}

interface SubclassFeature {
  name: string;
  description: string;
  type?: string;
  level?: number;
  availability?: {
    tier: string;
    minLevel: number;
    unlockCondition?: string;
  };
}

interface Subclass {
  name: string;
  description: string;
  spellcastTrait?: string;
  features?: SubclassFeature[];
}

interface SubclassesSectionProps {
  subclasses: Subclass[];
}

export function SubclassesSection({ subclasses }: SubclassesSectionProps) {
  if (!subclasses || subclasses.length === 0) return null;

  return (
    <DetailSection title="Subclasses">
      <div className="space-y-2">
        {subclasses.map((sub, i) => (
          <SubclassCard key={i} subclass={sub} />
        ))}
      </div>
    </DetailSection>
  );
}

function SubclassCard({ subclass }: { subclass: Subclass }) {
  return (
    <div className="bg-muted/30 rounded-lg border px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-sm font-medium">{subclass.name}</span>
        {subclass.spellcastTrait ? (
          <MetaBadge compact variant="outline">
            Spellcast: {subclass.spellcastTrait}
          </MetaBadge>
        ) : null}
      </div>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
        {subclass.description}
      </p>
      {subclass.features && subclass.features.length > 0 ? (
        <div className="mt-2 space-y-1.5">
          {subclass.features.map((feat, j) => (
            <SubclassFeatureItem key={j} feature={feat} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SubclassFeatureItem({ feature }: { feature: SubclassFeature }) {
  return (
    <div className="bg-background/50 rounded-md border-l-2 border-l-indigo-500/50 px-2.5 py-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium">{feature.name}</span>
        {feature.level != null && (
          <MetaBadge compact className={levelColors[feature.level] ?? ''}>
            Lvl {feature.level}
          </MetaBadge>
        )}
        {feature.type && (
          <MetaBadge compact variant="outline">
            {feature.type}
          </MetaBadge>
        )}
        {feature.availability && (
          <MetaBadge compact variant="secondary">
            {feature.availability.unlockCondition ??
              `Tier ${feature.availability.tier}`}
          </MetaBadge>
        )}
      </div>
      <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
        {feature.description}
      </p>
    </div>
  );
}

interface BackgroundQuestionsSectionProps {
  questions: string[];
}

export function BackgroundQuestionsSection({
  questions,
}: BackgroundQuestionsSectionProps) {
  if (!questions || questions.length === 0) return null;

  return (
    <DetailSection title="Background Questions">
      <ol className="text-muted-foreground list-inside list-decimal space-y-1 text-xs leading-relaxed">
        {questions.map((q, i) => (
          <li key={i}>{q}</li>
        ))}
      </ol>
    </DetailSection>
  );
}

interface ConnectionsSectionProps {
  connections: string[];
}

export function ConnectionsSection({ connections }: ConnectionsSectionProps) {
  if (!connections || connections.length === 0) return null;

  return (
    <DetailSection title="Connections">
      <DetailList items={connections} className="text-xs" />
    </DetailSection>
  );
}
