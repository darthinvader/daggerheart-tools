/**
 * Official content browser — unified content builder.
 *
 * Flattens the various SRD data arrays (adversaries, environments, classes,
 * ancestries, communities, domain cards, equipment, items) into a single
 * `OfficialItem[]` list consumed by the browser.
 */
import { ADVERSARIES } from '@/lib/data/adversaries';
import { ANCESTRIES } from '@/lib/data/characters/ancestries';
import { COMMUNITIES } from '@/lib/data/characters/communities';
import { ALL_CLASSES } from '@/lib/data/classes';
import { getAllDomainCards } from '@/lib/data/domains';
import { ENVIRONMENTS } from '@/lib/data/environments';
import {
  ALL_ARMOR,
  ALL_COMBAT_WHEELCHAIRS,
  ALL_CONSUMABLES,
  ALL_PRIMARY_WEAPONS,
  ALL_SECONDARY_WEAPONS,
  RELICS,
  UTILITY_ITEMS,
} from '@/lib/data/equipment';

import type { OfficialItem } from './use-official-content-filter';

export function buildOfficialContent(): OfficialItem[] {
  const items: OfficialItem[] = [];

  ADVERSARIES.forEach(adv => {
    items.push({
      id: `adv-${adv.name}`,
      name: adv.name,
      type: 'adversary',
      description: adv.description,
      tier: adv.tier,
      difficulty: adv.difficulty,
      role: adv.role,
      rawData: adv,
    });
  });

  ENVIRONMENTS.forEach(env => {
    items.push({
      id: `env-${env.name}`,
      name: env.name,
      type: 'environment',
      description: env.description,
      tier: env.tier,
      difficulty:
        typeof env.difficulty === 'number'
          ? env.difficulty
          : parseInt(String(env.difficulty), 10) || undefined,
      rawData: env,
    });
  });

  ALL_CLASSES.forEach(cls => {
    items.push({
      id: `class-${cls.name}`,
      name: cls.name,
      type: 'class',
      description: cls.description,
      domain: cls.domains?.join(', '),
      rawData: cls,
    });
    cls.subclasses.forEach(sub => {
      items.push({
        id: `subclass-${cls.name}-${sub.name}`,
        name: `${sub.name} (${cls.name})`,
        type: 'subclass',
        description: sub.description,
        domain:
          'domain' in sub ? (sub as { domain?: string }).domain : undefined,
        rawData: { ...sub, parentClass: cls.name },
      });
    });
  });

  ANCESTRIES.forEach(anc => {
    items.push({
      id: `ancestry-${anc.name}`,
      name: anc.name,
      type: 'ancestry',
      description: anc.description,
      rawData: anc,
    });
  });

  COMMUNITIES.forEach(comm => {
    items.push({
      id: `community-${comm.name}`,
      name: comm.name,
      type: 'community',
      description: comm.description,
      rawData: comm,
    });
  });

  getAllDomainCards().forEach(card => {
    items.push({
      id: `domain-${card.name}`,
      name: card.name,
      type: 'domain_card',
      description: card.description,
      level: card.level,
      domain: card.domain,
      rawData: card,
    });
  });

  [...ALL_PRIMARY_WEAPONS, ...ALL_SECONDARY_WEAPONS].forEach(weapon => {
    items.push({
      id: `equip-${weapon.name}`,
      name: weapon.name,
      type: 'equipment',
      description: weapon.features?.[0]?.description,
      tier: weapon.tier,
      category: 'Weapon',
      rawData: weapon,
    });
  });

  ALL_ARMOR.forEach(armor => {
    items.push({
      id: `armor-${armor.name}`,
      name: armor.name,
      type: 'equipment',
      description: armor.features?.[0]?.description,
      tier: armor.tier,
      category: 'Armor',
      rawData: armor,
    });
  });

  ALL_COMBAT_WHEELCHAIRS.forEach(wheelchair => {
    items.push({
      id: `wheelchair-${wheelchair.name}`,
      name: wheelchair.name,
      type: 'equipment',
      description: wheelchair.features?.[0]?.description,
      tier: wheelchair.tier,
      category: 'Combat Wheelchair',
      rawData: wheelchair,
    });
  });

  [...ALL_CONSUMABLES, ...RELICS, ...UTILITY_ITEMS].forEach(item => {
    items.push({
      id: `item-${item.name}`,
      name: item.name,
      type: 'item',
      description: item.features?.[0]?.description,
      tier: item.tier,
      rawData: item,
    });
  });

  return items;
}
