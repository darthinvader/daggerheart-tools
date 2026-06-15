import type { ReactNode } from 'react';

import { CATEGORY_CONFIG } from '@/components/inventory/constants';
import {
  DetailBody,
  DetailEntryList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import {
  getRarityTooltip,
  getTierValueHint,
  HINT,
} from '@/components/references/browser/reference-tooltips';
import type { AnyItem } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';
import {
  defaultRarityBadgeColor,
  rarityBadgeColors,
} from '@/lib/utils/reference-colors';

import {
  getShopItemCategory,
  SHOP_CATEGORY_SHORT,
} from './gear-bazaar-catalog-utils';

export function getGearItemFeatureEntries(item: AnyItem) {
  return item.features?.map(feature => ({
    title: feature.name,
    body: feature.description,
  }));
}

export function GearItemFocusIcon({ item }: { item: AnyItem }) {
  const category = getShopItemCategory(item);
  const catConfig = CATEGORY_CONFIG[category];
  const CatIcon = catConfig.icon;

  return (
    <span className={cn('gear-bazaar-focus-icon-inner', catConfig.bgColor)}>
      <CatIcon className={cn('size-3.5', catConfig.color)} aria-hidden />
    </span>
  );
}

export function GearItemFocusBadges({
  item,
  extra,
}: {
  item: AnyItem;
  extra?: ReactNode;
}) {
  const category = getShopItemCategory(item);
  const rarityStyle = rarityBadgeColors[item.rarity] ?? defaultRarityBadgeColor;

  return (
    <DetailMeta>
      <MetaBadge compact variant="outline">
        {SHOP_CATEGORY_SHORT[category]}
      </MetaBadge>
      <MetaBadge compact variant="outline">
        T{item.tier}
      </MetaBadge>
      <MetaBadge
        compact
        hint={getRarityTooltip(item.rarity)}
        variant="outline"
        className={`${rarityStyle.bg} ${rarityStyle.text} ${rarityStyle.border}`}
      >
        {item.rarity}
      </MetaBadge>
      {extra}
    </DetailMeta>
  );
}

export function GearItemReferenceDetail({
  item,
  priceLabel,
  ownedQty,
  showDescription = false,
}: {
  item: AnyItem;
  priceLabel?: string;
  ownedQty?: number;
  showDescription?: boolean;
}) {
  const category = getShopItemCategory(item);
  const features = getGearItemFeatureEntries(item);
  const usageType = (item as { usageType?: string }).usageType;
  const charges = (item as { charges?: number }).charges;

  return (
    <DetailBody className="gear-bazaar-focus-detail">
      <DetailSection title="At a glance">
        <DetailStatGrid cols={3}>
          {priceLabel != null ? (
            <DetailStat label="Price" value={priceLabel} />
          ) : null}
          <DetailStat
            label="Tier"
            value={item.tier}
            hint={HINT.tier}
            valueHint={getTierValueHint(item.tier)}
          />
          {priceLabel == null ? (
            <DetailStat
              label="Category"
              value={SHOP_CATEGORY_SHORT[category]}
            />
          ) : null}
          {priceLabel == null ? (
            <DetailStat
              label="Rarity"
              value={item.rarity}
              hint={getRarityTooltip(item.rarity)}
            />
          ) : null}
          {ownedQty != null ? (
            <DetailStat label="Owned" value={ownedQty} />
          ) : null}
          {item.cost != null ? (
            <DetailStat label="Cost" value={`${item.cost} handfuls`} />
          ) : null}
          {item.weight ? (
            <DetailStat label="Weight" value={item.weight} />
          ) : null}
          {usageType ? (
            <DetailStat label="Usage" value={usageType} hint={HINT.usageType} />
          ) : null}
          {charges != null ? (
            <DetailStat label="Charges" value={charges} />
          ) : null}
        </DetailStatGrid>
      </DetailSection>
      {showDescription && item.description?.trim() ? (
        <DetailSection title="Description">
          <DetailProse>{item.description}</DetailProse>
        </DetailSection>
      ) : null}
      {features && features.length > 0 ? (
        <DetailSection title="Features">
          <DetailEntryList entries={features} />
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}
