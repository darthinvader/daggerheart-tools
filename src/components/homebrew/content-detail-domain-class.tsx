/**
 * Content Detail Views — domain card + class + subclass.
 */
import {
  DetailBody,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import type { DomainCard } from '@/lib/schemas/domains';
import { getCardCosts } from '@/lib/utils/card-costs';

import {
  BackgroundQuestionsSection,
  ClassBaseStatsSection,
  ClassFeaturesSection,
  ClassHopeFeatureSection,
  ClassItemsSection,
  ClassOverviewSection,
  ConnectionsSection,
  SubclassesSection,
} from './content-detail-sections';
import { levelColors } from './content-detail-shared';

export function DomainCardDetail({ card }: { card: DomainCard }) {
  const costs = getCardCosts(card);
  const hopeCosts = costs.activationCosts.filter(c => c.type === 'Hope');
  const stressCosts = costs.activationCosts.filter(c => c.type === 'Stress');

  return (
    <DetailBody>
      {/* Meta */}
      <DetailSection title="Domain Card">
        <div className="flex flex-wrap items-center gap-1.5">
          <MetaBadge className={levelColors[card.level] ?? ''}>
            Level {card.level}
          </MetaBadge>
          <MetaBadge
            variant="outline"
            className="border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300"
          >
            {card.domain}
          </MetaBadge>
          <MetaBadge
            variant="outline"
            className="border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
          >
            {card.type}
          </MetaBadge>
        </div>
      </DetailSection>

      {/* Costs */}
      <DetailSection title="Costs">
        <DetailStatGrid
          cols={hopeCosts.length + stressCosts.length > 1 ? 3 : 2}
        >
          <DetailStat label="Recall Cost" value={costs.recallCost} />
          {hopeCosts.length > 0 && (
            <DetailStat
              label="Activation (Hope)"
              value={hopeCosts
                .map(c => (c.amount === 'any' ? 'X' : c.amount))
                .join(' + ')}
            />
          )}
          {stressCosts.length > 0 && (
            <DetailStat
              label="Activation (Stress)"
              value={stressCosts.reduce(
                (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
                0
              )}
            />
          )}
        </DetailStatGrid>
      </DetailSection>

      {/* Effect */}
      <DetailSection title="Effect">
        <DetailProse>{card.description}</DetailProse>
      </DetailSection>

      {/* Tags */}
      {card.tags && card.tags.length > 0 ? (
        <DetailSection title="Tags">
          <div className="flex flex-wrap gap-1.5">
            {card.tags.map((tag, i) => (
              <MetaBadge key={i} variant="outline">
                {tag}
              </MetaBadge>
            ))}
          </div>
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}

export function ClassDetail({ raw }: { raw: unknown }) {
  const cls = raw as {
    name: string;
    description: string;
    domains?: string[];
    startingHitPoints?: number;
    startingEvasion?: number;
    hopeFeature?: { name: string; description: string; hopeCost: number };
    classFeatures?: Array<{ name: string; description: string; type?: string }>;
    classItems?: string[];
    backgroundQuestions?: string[];
    connections?: string[];
    subclasses?: Array<{
      name: string;
      description: string;
      spellcastTrait?: string;
      features?: Array<{
        name: string;
        description: string;
        type?: string;
        level?: number;
        availability?: {
          tier: string;
          minLevel: number;
          unlockCondition?: string;
        };
      }>;
    }>;
  };

  return (
    <DetailBody>
      <ClassOverviewSection
        description={cls.description}
        domains={cls.domains}
      />
      <ClassBaseStatsSection
        startingHitPoints={cls.startingHitPoints}
        startingEvasion={cls.startingEvasion}
      />
      {cls.hopeFeature && (
        <ClassHopeFeatureSection hopeFeature={cls.hopeFeature} />
      )}
      {cls.classFeatures && (
        <ClassFeaturesSection features={cls.classFeatures} />
      )}
      {cls.classItems && <ClassItemsSection items={cls.classItems} />}
      {cls.subclasses && <SubclassesSection subclasses={cls.subclasses} />}
      {cls.backgroundQuestions && (
        <BackgroundQuestionsSection questions={cls.backgroundQuestions} />
      )}
      {cls.connections && <ConnectionsSection connections={cls.connections} />}
    </DetailBody>
  );
}

export function SubclassDetail({ raw }: { raw: unknown }) {
  const sub = raw as {
    name: string;
    description: string;
    parentClass?: string;
    spellcastTrait?: string;
    features?: Array<{
      name: string;
      description: string;
      type?: string;
      level?: number;
      availability?: {
        tier: string;
        minLevel: number;
        unlockCondition?: string;
      };
    }>;
  };

  return (
    <DetailBody>
      {/* Overview */}
      <DetailSection title="Overview">
        <DetailProse>{sub.description}</DetailProse>
        {sub.parentClass || sub.spellcastTrait ? (
          <div className="flex flex-wrap gap-1.5">
            {sub.parentClass && (
              <MetaBadge variant="outline">{sub.parentClass}</MetaBadge>
            )}
            {sub.spellcastTrait && (
              <MetaBadge variant="secondary">
                Spellcast: {sub.spellcastTrait}
              </MetaBadge>
            )}
          </div>
        ) : null}
      </DetailSection>

      {/* Features */}
      {sub.features && sub.features.length > 0 ? (
        <DetailSection title="Features">
          <div className="space-y-1.5">
            {sub.features.map((feat, i) => (
              <div key={i} className="bg-muted/30 rounded-lg border px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-medium">{feat.name}</span>
                  {feat.level != null && (
                    <MetaBadge
                      compact
                      className={levelColors[feat.level] ?? ''}
                    >
                      Lvl {feat.level}
                    </MetaBadge>
                  )}
                  {feat.type && (
                    <MetaBadge compact variant="outline">
                      {feat.type}
                    </MetaBadge>
                  )}
                  {feat.availability && (
                    <MetaBadge compact variant="secondary">
                      {feat.availability.unlockCondition ??
                        `Tier ${feat.availability.tier}`}
                    </MetaBadge>
                  )}
                </div>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed whitespace-pre-line">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}
