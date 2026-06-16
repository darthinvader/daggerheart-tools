import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import {
  DetailBody,
  DetailEntryList,
  DetailList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getDomainTooltip,
  HINT,
  MetaBadge,
  REFERENCE_GLOSSARY,
} from '@/components/references/browser';
import type { GameClass, GameSubclass } from '@/lib/data/classes/types';
import { cn } from '@/lib/utils';
import { domainBadgeColors } from '@/lib/utils/reference-colors';

const FEATURE_TYPE_TOOLTIPS: Record<string, string> = {
  foundation: REFERENCE_GLOSSARY.featureTypeFoundation,
  specialization: REFERENCE_GLOSSARY.featureTypeSpecialization,
  mastery: REFERENCE_GLOSSARY.featureTypeMastery,
  active: REFERENCE_GLOSSARY.featureTypeActive,
};

const featureTypeColors: Record<string, string> = {
  foundation:
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  specialization:
    'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30',
  mastery:
    'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
  active:
    'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
};

function FeatureTypeBadge({ type }: { type: string }) {
  return (
    <MetaBadge
      hint={FEATURE_TYPE_TOOLTIPS[type] ?? REFERENCE_GLOSSARY.classFeature}
      variant="outline"
      className={cn(
        'text-[10px]',
        featureTypeColors[type] ?? featureTypeColors.active
      )}
    >
      {type}
    </MetaBadge>
  );
}

function SubclassCard({ subclass }: { subclass: GameSubclass }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const spellcastTrait =
    'spellcastTrait' in subclass ? subclass.spellcastTrait : null;

  return (
    <div className="bg-muted/30 rounded-lg border">
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        className="hover:bg-muted/50 flex w-full items-center justify-between gap-3 p-3 text-left transition-colors"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{subclass.name}</span>
            {spellcastTrait && (
              <MetaBadge
                compact
                hint={`${REFERENCE_GLOSSARY.spellcastTrait} This subclass uses ${spellcastTrait}.`}
                variant="outline"
              >
                {spellcastTrait}
              </MetaBadge>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {subclass.description}
          </p>
        </div>
        <ChevronDown
          className={cn(
            'text-muted-foreground size-4 shrink-0 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      {isOpen && (
        <div className="border-t p-3">
          <DetailEntryList
            entries={subclass.features.map(feature => ({
              title: feature.name,
              badge: (
                <div className="flex shrink-0 gap-1">
                  <FeatureTypeBadge type={feature.type} />
                  <MetaBadge
                    compact
                    hint={`You gain this subclass feature when you reach character level ${feature.level}.`}
                    variant="outline"
                  >
                    Lvl {feature.level}
                  </MetaBadge>
                </div>
              ),
              body: feature.description,
            }))}
          />
        </div>
      )}
    </div>
  );
}

export function ClassDetailMeta({ gameClass }: { gameClass: GameClass }) {
  return (
    <DetailMeta>
      {gameClass.domains.map(domain => (
        <MetaBadge
          key={domain}
          hint={getDomainTooltip(domain)}
          variant="outline"
          className={domainBadgeColors[domain] ?? 'bg-muted'}
        >
          {domain}
        </MetaBadge>
      ))}
    </DetailMeta>
  );
}

export function ClassDetail({
  gameClass,
  compare = false,
}: {
  gameClass: GameClass;
  compare?: boolean;
}) {
  return (
    <DetailBody>
      <DetailSection title="Overview" compare={compare}>
        <DetailProse>{gameClass.description}</DetailProse>
      </DetailSection>

      <DetailSection title="Base stats" compare={compare}>
        <DetailStatGrid compare={compare}>
          <DetailStat
            label="Hit Points"
            value={gameClass.startingHitPoints}
            hint={HINT.hp}
            valueHint={`${gameClass.startingHitPoints} starting HP — how much damage you can take at level 1.`}
            compare={compare}
          />
          <DetailStat
            label="Evasion"
            value={gameClass.startingEvasion}
            hint={HINT.evasion}
            valueHint={`${gameClass.startingEvasion} starting Evasion — adversaries need d20 + modifier ≥ this to hit you at level 1.`}
            compare={compare}
          />
        </DetailStatGrid>
      </DetailSection>

      <DetailSection title="Hope feature" compare={compare}>
        <DetailEntryList
          entries={[
            {
              title: gameClass.hopeFeature.name,
              badge: (
                <MetaBadge
                  hint={`${REFERENCE_GLOSSARY.hopeCost} This feature costs ${gameClass.hopeFeature.hopeCost} Hope to use.`}
                  variant="outline"
                >
                  {gameClass.hopeFeature.hopeCost} Hope
                </MetaBadge>
              ),
              body: gameClass.hopeFeature.description,
            },
          ]}
        />
      </DetailSection>

      <DetailSection title="Class features" compare={compare}>
        <DetailEntryList
          entries={gameClass.classFeatures.map(feature => ({
            title: feature.name,
            badge: <FeatureTypeBadge type={feature.type} />,
            body: feature.description,
          }))}
        />
      </DetailSection>

      <DetailSection title="Class items" compare={compare}>
        <DetailList items={[...gameClass.classItems]} />
      </DetailSection>

      <DetailSection
        title={`Subclasses (${gameClass.subclasses.length})`}
        compare={compare}
      >
        <div className="space-y-3">
          {gameClass.subclasses.map(subclass => (
            <SubclassCard key={subclass.name} subclass={subclass} />
          ))}
        </div>
      </DetailSection>

      <DetailSection title="Background questions" compare={compare}>
        <DetailList
          items={[...gameClass.backgroundQuestions]}
          className="list-decimal pl-5"
        />
      </DetailSection>

      <DetailSection title="Connections" compare={compare}>
        <DetailList items={[...gameClass.connections]} />
      </DetailSection>
    </DetailBody>
  );
}
