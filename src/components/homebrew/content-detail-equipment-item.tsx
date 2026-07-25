/**
 * Content Detail Views — equipment + item.
 */
import {
  DetailBody,
  DetailKv,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import { formatLooseDamageDice } from '@/lib/utils/format-damage';

import { DetailFeatureList } from './content-detail-shared';

export function EquipmentDetail({ raw }: { raw: unknown }) {
  const equip = raw as {
    name: string;
    tier?: string;
    type?: string;
    trait?: string;
    range?: string;
    burden?: number;
    damage?: {
      diceType?: string;
      count?: number;
      modifier?: number;
      type?: string;
    };
    features?: Array<{ name: string; description: string }>;
    slots?: number;
    baseScore?: number;
  };

  const damageString = formatLooseDamageDice(equip.damage, 'full');

  const stats: { label: string; value: string | number }[] = [];
  if (equip.tier) stats.push({ label: 'Tier', value: equip.tier });
  if (equip.type) stats.push({ label: 'Type', value: equip.type });
  if (equip.trait) stats.push({ label: 'Trait', value: equip.trait });
  if (equip.range) stats.push({ label: 'Range', value: equip.range });
  if (equip.burden != null)
    stats.push({ label: 'Burden', value: equip.burden });
  if (equip.slots != null) stats.push({ label: 'Slots', value: equip.slots });
  if (equip.baseScore != null)
    stats.push({ label: 'Base Score', value: equip.baseScore });

  return (
    <DetailBody>
      {/* Stats */}
      {stats.length > 0 ? (
        <DetailSection title="Stats">
          <DetailStatGrid cols={stats.length > 2 ? 3 : 2}>
            {stats.map(stat => (
              <DetailStat
                key={stat.label}
                label={stat.label}
                value={stat.value}
              />
            ))}
          </DetailStatGrid>
        </DetailSection>
      ) : null}

      {/* Damage */}
      {damageString ? (
        <DetailSection title="Damage">
          <DetailKv>
            <span className="font-semibold text-red-600 tabular-nums dark:text-red-400">
              {damageString}
            </span>
          </DetailKv>
        </DetailSection>
      ) : null}

      {/* Features */}
      {equip.features && equip.features.length > 0 ? (
        <DetailSection title="Features">
          <DetailFeatureList features={equip.features} />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}

export function ItemDetail({ raw }: { raw: unknown }) {
  const item = raw as {
    name: string;
    tier?: string;
    rarity?: string;
    effect?: string;
    features?: Array<{ name: string; description: string }>;
  };

  return (
    <DetailBody>
      {/* Meta */}
      {item.tier || item.rarity ? (
        <DetailSection title="Item">
          <div className="flex flex-wrap items-center gap-1.5">
            {item.tier && <MetaBadge variant="outline">{item.tier}</MetaBadge>}
            {item.rarity && (
              <MetaBadge variant="outline" className="capitalize">
                {item.rarity}
              </MetaBadge>
            )}
          </div>
        </DetailSection>
      ) : null}

      {/* Effect */}
      {item.effect ? (
        <DetailSection title="Effect">
          <DetailProse>{item.effect}</DetailProse>
        </DetailSection>
      ) : null}

      {/* Features */}
      {item.features && item.features.length > 0 ? (
        <DetailSection title="Features">
          <DetailFeatureList features={item.features} />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}
