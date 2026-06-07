import {
  DetailBody,
  DetailEntryList,
  DetailList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getRarityTooltip,
  getTierValueHint,
  HINT,
  MetaBadge,
  REFERENCE_GLOSSARY,
} from '@/components/references/browser';
import type {
  ArmorModification,
  Consumable,
  Potion,
  Recipe,
  Relic,
  UtilityItem,
  WeaponModification,
} from '@/lib/schemas/equipment';
import {
  defaultRarityBadgeColor,
  rarityBadgeColors,
} from '@/lib/utils/reference-colors';

import { categoryLabels, categoryTooltips } from './constants';
import type { InventoryItem } from './types';

function featureEntries(
  features: Array<{ name: string; description: string }>
) {
  return features.map(f => ({ title: f.name, body: f.description }));
}

export function InventoryDetailMeta({ item }: { item: InventoryItem }) {
  const rarityStyle =
    rarityBadgeColors[item.data.rarity] ?? defaultRarityBadgeColor;

  return (
    <DetailMeta>
      <MetaBadge
        hint={categoryTooltips[item.type] ?? REFERENCE_GLOSSARY.utilityItem}
        variant="outline"
      >
        {categoryLabels[item.type]}
      </MetaBadge>
      <MetaBadge
        hint={getRarityTooltip(item.data.rarity)}
        variant="outline"
        className={`${rarityStyle.bg} ${rarityStyle.text} ${rarityStyle.border}`}
      >
        {item.data.rarity}
      </MetaBadge>
    </DetailMeta>
  );
}

function UtilityDetail({ item }: { item: UtilityItem }) {
  return (
    <DetailBody>
      <DetailSection title="Stats">
        <DetailStatGrid cols={3}>
          <DetailStat
            label="Tier"
            value={item.tier}
            hint={HINT.tier}
            valueHint={getTierValueHint(item.tier)}
          />
          <DetailStat
            label="Usage"
            value={item.usageType}
            hint={HINT.usageType}
            valueHint={`${item.usageType} — ${REFERENCE_GLOSSARY.usageType}`}
          />
          {item.charges != null && (
            <DetailStat
              label="Charges"
              value={item.charges}
              hint={HINT.charges}
              valueHint={`${item.charges} uses before depleted.`}
            />
          )}
        </DetailStatGrid>
        {item.rechargePeriod && (
          <DetailStat
            label="Recharge"
            value={item.rechargePeriod.replace('_', ' ')}
            hint={HINT.recharge}
            valueHint={`Regains charges ${item.rechargePeriod.replace('_', ' ')}.`}
            className="mt-2"
          />
        )}
      </DetailSection>
      <DetailSection title="Features">
        <DetailEntryList entries={featureEntries(item.features)} />
      </DetailSection>
    </DetailBody>
  );
}

function ConsumableDetail({ item }: { item: Consumable }) {
  return (
    <DetailBody>
      {item.duration && (
        <DetailSection title="Duration">
          <DetailStat
            label="Lasts"
            value={item.duration}
            valueHint="How long the effect lasts once used."
          />
        </DetailSection>
      )}
      <DetailSection title="Effect">
        <DetailProse>{item.effect}</DetailProse>
      </DetailSection>
      {item.features.length > 0 && (
        <DetailSection title="Features">
          <DetailEntryList entries={featureEntries(item.features)} />
        </DetailSection>
      )}
    </DetailBody>
  );
}

function PotionDetail({ potion }: { potion: Potion }) {
  return (
    <DetailBody>
      <DetailSection title="Stats">
        <DetailStatGrid cols={2}>
          <DetailStat
            label="Type"
            value={potion.potionType}
            valueHint="Potion category — healing, buff, etc."
          />
          {potion.duration && (
            <DetailStat
              label="Duration"
              value={potion.duration}
              valueHint="How long the effect lasts after drinking."
            />
          )}
        </DetailStatGrid>
      </DetailSection>
      <DetailSection title="Effect">
        <DetailProse>{potion.effect}</DetailProse>
      </DetailSection>
    </DetailBody>
  );
}

function RelicDetail({ relic }: { relic: Relic }) {
  return (
    <DetailBody>
      {(relic.traitBonus || relic.experienceBonus) && (
        <DetailSection title="Bonuses">
          <DetailStatGrid cols={2}>
            {relic.traitBonus && (
              <DetailStat
                label="Trait"
                value={`+${relic.traitBonus.bonus} ${relic.traitBonus.trait}`}
                valueHint={`Adds +${relic.traitBonus.bonus} to ${relic.traitBonus.trait} rolls while carried.`}
              />
            )}
            {relic.experienceBonus && (
              <DetailStat
                label="Experience"
                value={`+${relic.experienceBonus.bonus} ${relic.experienceBonus.experience}`}
                valueHint={`Adds +${relic.experienceBonus.bonus} when that Experience applies.`}
              />
            )}
          </DetailStatGrid>
        </DetailSection>
      )}
      <DetailSection title="Features">
        <DetailEntryList entries={featureEntries(relic.features)} />
      </DetailSection>
      <DetailSection title="Exclusivity">
        <DetailProse>{relic.exclusivity}</DetailProse>
      </DetailSection>
    </DetailBody>
  );
}

function WeaponModDetail({ mod }: { mod: WeaponModification }) {
  return (
    <DetailBody>
      <DetailSection title="Modification">
        <DetailStat
          label="Type"
          value={mod.modificationType}
          valueHint="Kind of weapon modification — blade upgrade, grip, enchantment, etc."
          className="capitalize"
        />
      </DetailSection>
      {mod.traitChange && (
        <DetailSection title="Trait change">
          <DetailProse>
            <span className="text-foreground font-medium">
              {mod.traitChange.trait}
            </span>
            {' — '}
            {mod.traitChange.description}
          </DetailProse>
        </DetailSection>
      )}
      {mod.featureAdded && (
        <DetailSection title="Added feature">
          <DetailEntryList
            entries={[
              {
                title: mod.featureAdded.name,
                body: mod.featureAdded.description,
              },
            ]}
          />
        </DetailSection>
      )}
      {mod.features.length > 0 && (
        <DetailSection title="Features">
          <DetailEntryList entries={featureEntries(mod.features)} />
        </DetailSection>
      )}
    </DetailBody>
  );
}

function ArmorModDetail({ mod }: { mod: ArmorModification }) {
  return (
    <DetailBody>
      <DetailSection title="Modification">
        <DetailStat
          label="Type"
          value={mod.modificationType}
          valueHint="Kind of armor modification — plating, lining, enchantment, etc."
          className="capitalize"
        />
      </DetailSection>
      {mod.featureAdded && (
        <DetailSection title="Added feature">
          <DetailEntryList
            entries={[
              {
                title: mod.featureAdded.name,
                body: mod.featureAdded.description,
              },
            ]}
          />
        </DetailSection>
      )}
      {mod.features.length > 0 && (
        <DetailSection title="Features">
          <DetailEntryList entries={featureEntries(mod.features)} />
        </DetailSection>
      )}
    </DetailBody>
  );
}

function RecipeDetail({ recipe }: { recipe: Recipe }) {
  return (
    <DetailBody>
      <DetailSection title="Creates">
        <DetailProse>{recipe.craftedItem}</DetailProse>
      </DetailSection>
      {recipe.materials.length > 0 && (
        <DetailSection title="Materials">
          <DetailList items={recipe.materials} />
        </DetailSection>
      )}
      <DetailSection title="Instructions">
        <DetailProse>{recipe.instructions}</DetailProse>
      </DetailSection>
      {recipe.downtimeRequired && (
        <DetailSection title="Downtime">
          <DetailStat
            label="Requires"
            value="Downtime"
            hint={REFERENCE_GLOSSARY.downtime}
          />
        </DetailSection>
      )}
    </DetailBody>
  );
}

export function InventoryDetail({ item }: { item: InventoryItem }) {
  switch (item.type) {
    case 'utility':
      return <UtilityDetail item={item.data} />;
    case 'consumable':
      return <ConsumableDetail item={item.data} />;
    case 'potion':
      return <PotionDetail potion={item.data} />;
    case 'relic':
      return <RelicDetail relic={item.data} />;
    case 'weapon-mod':
      return <WeaponModDetail mod={item.data} />;
    case 'armor-mod':
      return <ArmorModDetail mod={item.data} />;
    case 'recipe':
      return <RecipeDetail recipe={item.data} />;
  }
}
