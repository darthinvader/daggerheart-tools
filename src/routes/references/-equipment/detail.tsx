import * as React from 'react';

import {
  DetailBody,
  DetailKv,
  DetailMeta,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getMajorThresholdValueHint,
  getReferenceEquipmentTooltip,
  getSevereThresholdValueHint,
  getTierValueHint,
  getWeaponDamageValueHint,
  HINT,
  MetaBadge,
  RefTerm,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';
import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  SpecialArmor,
  StandardArmor,
} from '@/lib/schemas/equipment';
import { formatDamageDice } from '@/lib/utils/format-damage';

import { equipmentTypeLabels } from './constants';
import { parseFeatureModifier } from './helpers';
import type { EquipmentItem } from './types';

function CollapsibleFeatureList({
  features,
}: {
  features: Array<{ name: string; description: string }>;
}) {
  if (!features || features.length === 0) return null;
  return (
    <DetailSection title={`Features (${features.length})`}>
      <div className="space-y-2">
        {features.map((feature, idx) => {
          const mod = parseFeatureModifier(feature);
          return (
            <div
              key={idx}
              className="bg-muted/30 rounded-lg border px-3 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-foreground font-medium">
                  {feature.name}
                </span>
                {mod && (
                  <Badge
                    variant="outline"
                    className={`py-0 text-xs ${
                      mod.isPositive
                        ? 'border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400'
                        : 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400'
                    }`}
                  >
                    {mod.modifier}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground mt-1 text-sm">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </DetailSection>
  );
}

function WeaponStatsSection({
  weapon,
  compare = false,
}: {
  weapon: PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
  compare?: boolean;
}) {
  const formattedDamage = formatDamageDice(weapon.damage, 'abbrev') ?? '';

  return (
    <DetailSection title="Weapon stats" compare={compare}>
      <DetailStatGrid cols={4} compare={compare}>
        <DetailStat
          label="Damage"
          value={formattedDamage}
          hint={HINT.damage}
          valueHint={getWeaponDamageValueHint(
            formattedDamage,
            weapon.damage.type === 'phy'
          )}
          compare={compare}
        />
        <DetailStat
          label="Trait"
          value={weapon.trait}
          hint={HINT.trait}
          valueHint={getReferenceEquipmentTooltip(weapon.trait)}
          compare={compare}
        />
        <DetailStat
          label="Range"
          value={weapon.range}
          hint={HINT.range}
          valueHint={getReferenceEquipmentTooltip(weapon.range)}
          compare={compare}
        />
        <DetailStat
          label="Burden"
          value={weapon.burden}
          hint={HINT.burden}
          valueHint={getReferenceEquipmentTooltip(weapon.burden)}
          compare={compare}
        />
      </DetailStatGrid>
    </DetailSection>
  );
}

export function EquipmentDetailMeta({ item }: { item: EquipmentItem }) {
  const { type, data } = item;
  const typeLabel = equipmentTypeLabels[type];
  const tier = data.tier;

  let secondary: string;
  if (type === 'armor') {
    const armor = data as StandardArmor | SpecialArmor;
    const isStandard = 'isStandard' in armor && armor.isStandard;
    secondary = `${armor.armorType} ${isStandard ? '(Standard)' : '(Special)'}`;
  } else if (type === 'wheelchair') {
    secondary = (data as CombatWheelchair).frameType;
  } else {
    secondary = (data as PrimaryWeapon | SecondaryWeapon).trait;
  }

  return (
    <DetailMeta>
      <MetaBadge variant="outline">{typeLabel}</MetaBadge>
      <MetaBadge hint={getTierValueHint(tier)} variant="outline">
        Tier {tier}
      </MetaBadge>
      <MetaBadge
        variant="outline"
        hint={
          type === 'armor'
            ? `${secondary} armor type.`
            : getReferenceEquipmentTooltip(secondary)
        }
      >
        {secondary}
      </MetaBadge>
    </DetailMeta>
  );
}

export const ItemDetail = React.memo(function ItemDetail({
  item,
  compare = false,
}: {
  item: EquipmentItem;
  compare?: boolean;
}) {
  const { type, data } = item;

  if (type === 'armor') {
    const armor = data as StandardArmor | SpecialArmor;
    const evMod =
      armor.evasionModifier >= 0
        ? `+${armor.evasionModifier}`
        : `${armor.evasionModifier}`;
    return (
      <DetailBody>
        <DetailSection title="Armor stats" compare={compare}>
          <DetailStatGrid compare={compare}>
            <DetailStat
              label="Armor score"
              value={armor.baseScore}
              hint={HINT.armorScore}
              valueHint={`${armor.baseScore} Armor Score — typically ${armor.baseScore} Armor Slots to reduce damage one threshold step.`}
              compare={compare}
            />
            <DetailStat
              label="Evasion mod"
              value={evMod}
              hint={HINT.evasion}
              valueHint={`${evMod} to your Evasion while wearing this armor (before level bonuses).`}
              compare={compare}
            />
          </DetailStatGrid>
        </DetailSection>
        <DetailSection title="Thresholds" compare={compare}>
          <DetailKv>
            <RefTerm
              hint={getMajorThresholdValueHint(
                armor.baseThresholds.major,
                armor.baseThresholds.severe
              )}
            >
              Major {armor.baseThresholds.major}+
            </RefTerm>
            {' · '}
            <RefTerm
              hint={getSevereThresholdValueHint(armor.baseThresholds.severe)}
            >
              Severe {armor.baseThresholds.severe}+
            </RefTerm>
          </DetailKv>
        </DetailSection>
        <CollapsibleFeatureList features={armor.features ?? []} />
      </DetailBody>
    );
  }

  if (type === 'wheelchair') {
    const w = data as CombatWheelchair;
    return (
      <DetailBody>
        <WeaponStatsSection weapon={w} compare={compare} />
        <CollapsibleFeatureList features={w.features ?? []} />
      </DetailBody>
    );
  }

  const w = data as PrimaryWeapon | SecondaryWeapon;
  return (
    <DetailBody>
      <WeaponStatsSection weapon={w} compare={compare} />
      <CollapsibleFeatureList features={w.features ?? []} />
    </DetailBody>
  );
});
