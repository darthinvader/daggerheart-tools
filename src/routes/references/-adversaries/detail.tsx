import { roleColors } from '@/components/homebrew/homebrew-list-config';
import {
  DetailBody,
  DetailEntryList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getAdversaryDamageValueHint,
  getAdversaryRoleTooltip,
  getAdversaryThresholdsValueHint,
  getAttackModifierHint,
  getReferenceEquipmentTooltip,
  getTierValueHint,
  HINT,
  MetaBadge,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { tierColors } from '@/lib/utils/tier-colors';

import { FEATURE_TYPE_STYLES } from './constants';
import {
  type AdversaryItem,
  formatThresholds,
  parseExperience,
  parseFeature,
} from './helpers';

function MotiveChips({ text }: { text: string }) {
  const motives = text
    .split(',')
    .map(motive => motive.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-wrap gap-1.5">
      {motives.map(motive => (
        <Badge key={motive} variant="outline" className="text-xs font-normal">
          {motive}
        </Badge>
      ))}
    </div>
  );
}

function FeatureTypeBadge({ type }: { type: string }) {
  const style =
    FEATURE_TYPE_STYLES[type] ??
    'bg-muted/60 text-muted-foreground border-border';
  return (
    <Badge variant="outline" className={cn('py-0 text-[10px]', style)}>
      {type}
    </Badge>
  );
}

export function AdversaryDetailMeta({
  adversary,
}: {
  adversary: AdversaryItem;
}) {
  return (
    <DetailMeta>
      <MetaBadge
        hint={getTierValueHint(adversary.tier)}
        variant="outline"
        className={tierColors[adversary.tier]}
      >
        Tier {adversary.tier}
      </MetaBadge>
      <MetaBadge
        hint={getAdversaryRoleTooltip(adversary.role)}
        variant="outline"
        className={roleColors[adversary.role]}
      >
        {adversary.role}
      </MetaBadge>
    </DetailMeta>
  );
}

export function AdversaryDetail({
  adversary,
  compare = false,
}: {
  adversary: AdversaryItem;
  compare?: boolean;
}) {
  const statsSection = (
    <DetailSection title="Core stats" compare={compare}>
      <DetailStatGrid compare={compare}>
        <DetailStat
          label="Difficulty"
          value={adversary.difficulty}
          hint={HINT.difficulty}
          valueHint={`PCs need ${adversary.difficulty}+ on 2d12 + trait attack rolls (this adversary’s Evasion).`}
          compare={compare}
        />
        <DetailStat
          label="Thresholds"
          value={formatThresholds(adversary.thresholds)}
          hint={HINT.thresholds}
          valueHint={getAdversaryThresholdsValueHint(adversary.thresholds)}
          compare={compare}
        />
        <DetailStat
          label="HP"
          value={adversary.hp}
          hint={HINT.hp}
          valueHint={`This adversary marks HP when damage crosses its thresholds — ${adversary.hp} HP total.`}
          compare={compare}
        />
        <DetailStat
          label="Stress"
          value={adversary.stress}
          hint={HINT.stress}
          valueHint={`Can mark up to ${adversary.stress} Stress before becoming Vulnerable.`}
          compare={compare}
        />
      </DetailStatGrid>
    </DetailSection>
  );

  const attackSection = (
    <DetailSection title="Attack" compare={compare}>
      <DetailStatGrid compare={compare}>
        <DetailStat
          label="Modifier"
          value={adversary.attack.modifier}
          hint={HINT.attackMod}
          valueHint={getAttackModifierHint(String(adversary.attack.modifier))}
          compare={compare}
        />
        <DetailStat
          label="Attack"
          value={adversary.attack.name}
          hint={HINT.attackName}
          valueHint={`${adversary.attack.name} — ${adversary.attack.range}, ${adversary.attack.damage} on a hit.`}
          compare={compare}
        />
        <DetailStat
          label="Range"
          value={adversary.attack.range}
          hint={HINT.range}
          valueHint={
            getReferenceEquipmentTooltip(adversary.attack.range) ??
            adversary.attack.range
          }
          compare={compare}
        />
        <DetailStat
          label="Damage"
          value={adversary.attack.damage}
          hint={HINT.damage}
          valueHint={getAdversaryDamageValueHint(
            adversary.attack.damage,
            adversary.attack.name
          )}
          compare={compare}
        />
      </DetailStatGrid>
    </DetailSection>
  );

  const overviewSection = (
    <DetailSection title="Overview" compare={compare}>
      <DetailProse>{adversary.description}</DetailProse>
    </DetailSection>
  );

  const motivesSection = adversary.motivesAndTactics ? (
    <DetailSection title="Motives & Tactics" compare={compare}>
      <MotiveChips text={adversary.motivesAndTactics} />
    </DetailSection>
  ) : compare ? (
    <DetailSection title="Motives & Tactics" compare>
      <DetailProse>—</DetailProse>
    </DetailSection>
  ) : null;

  const experiencesSection =
    adversary.experiences.length > 0 ? (
      <DetailSection title="Experiences" compare={compare}>
        <DetailEntryList
          entries={adversary.experiences.map(exp => {
            const parsed = parseExperience(exp);
            return {
              title: parsed.name,
              badge: parsed.bonus ? (
                <Badge
                  variant="outline"
                  className="py-0 font-mono text-[10px] tabular-nums"
                >
                  {parsed.bonus}
                </Badge>
              ) : undefined,
              body: parsed.description,
            };
          })}
        />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Experiences" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  const featuresSection =
    adversary.features.length > 0 ? (
      <DetailSection title="Features" compare={compare}>
        <DetailEntryList
          entries={adversary.features.map(feature => {
            const parsed = parseFeature(feature);
            return {
              title: parsed.name,
              badge: parsed.type ? (
                <FeatureTypeBadge type={parsed.type} />
              ) : undefined,
              body: parsed.description || undefined,
            };
          })}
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
          {attackSection}
          {overviewSection}
          {motivesSection}
          {experiencesSection}
          {featuresSection}
        </>
      ) : (
        <>
          {overviewSection}
          {motivesSection}
          {statsSection}
          {attackSection}
          {experiencesSection}
          {featuresSection}
        </>
      )}
    </DetailBody>
  );
}
