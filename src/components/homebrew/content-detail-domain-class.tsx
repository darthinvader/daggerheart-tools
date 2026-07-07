/**
 * Content Detail Views — domain card + class + subclass.
 */
import { BookOpen, Sparkles, Zap } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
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
    <div className="space-y-4">
      {/* Card Info */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
          <Sparkles className="size-3" />
          Card Details
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3">
            <div className="text-muted-foreground text-xs">Level</div>
            <div className="text-xl font-bold text-indigo-700 dark:text-indigo-400">
              {card.level}
            </div>
          </div>
          <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-3">
            <div className="text-muted-foreground text-xs">Domain</div>
            <div className="text-sm font-semibold text-purple-700 dark:text-purple-400">
              {card.domain}
            </div>
          </div>
          <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3">
            <div className="text-muted-foreground text-xs">Type</div>
            <div className="text-sm font-semibold text-cyan-700 dark:text-cyan-400">
              {card.type}
            </div>
          </div>
        </div>
      </div>

      {/* Costs */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
          <Zap className="size-3" />
          Costs
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="min-w-20 flex-1 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3">
            <div className="text-muted-foreground text-xs">Recall Cost</div>
            <div className="text-lg font-bold text-sky-700 dark:text-sky-400">
              {costs.recallCost}
            </div>
          </div>
          {hopeCosts.length > 0 && (
            <div className="min-w-20 flex-1 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
              <div className="text-muted-foreground text-xs">
                Activation (Hope)
              </div>
              <div className="text-lg font-bold text-amber-700 dark:text-amber-400">
                {hopeCosts
                  .map(c => (c.amount === 'any' ? 'X' : c.amount))
                  .join(' + ')}
              </div>
            </div>
          )}
          {stressCosts.length > 0 && (
            <div className="min-w-20 flex-1 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
              <div className="text-muted-foreground text-xs">
                Activation (Stress)
              </div>
              <div className="text-lg font-bold text-red-700 dark:text-red-400">
                {stressCosts.reduce(
                  (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
                  0
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sky-700 uppercase dark:text-sky-300">
          <BookOpen className="size-3" />
          Effect
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-line">
          {card.description}
        </p>
      </div>

      {/* Tags */}
      {card.tags && card.tags.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-teal-700 uppercase dark:text-teal-300">
            Tags
          </div>
          <div className="flex flex-wrap gap-2">
            {card.tags.map((tag, i) => (
              <Badge
                key={i}
                variant="outline"
                className="border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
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
    <div className="space-y-4">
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
    </div>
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
    <div className="space-y-4">
      {/* Overview */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
          Overview
        </div>
        <p className="text-muted-foreground text-sm">{sub.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {sub.parentClass && (
            <Badge variant="outline">{sub.parentClass}</Badge>
          )}
          {sub.spellcastTrait && (
            <Badge variant="secondary">Spellcast: {sub.spellcastTrait}</Badge>
          )}
        </div>
      </div>

      {/* Features */}
      {sub.features && sub.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
            <Sparkles className="size-3" />
            Features
          </div>
          <div className="space-y-2">
            {sub.features.map((feat, i) => (
              <div
                key={i}
                className="bg-muted/50 rounded-lg border-l-4 border-l-violet-500/50 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{feat.name}</span>
                  {feat.level != null && (
                    <Badge
                      className={`py-0 text-xs ${levelColors[feat.level] ?? ''}`}
                    >
                      Level {feat.level}
                    </Badge>
                  )}
                  {feat.type && (
                    <Badge variant="outline" className="text-xs">
                      {feat.type}
                    </Badge>
                  )}
                  {feat.availability && (
                    <Badge variant="secondary" className="text-xs">
                      {feat.availability.unlockCondition ??
                        `Tier ${feat.availability.tier}`}
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground mt-1 text-sm whitespace-pre-line">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
