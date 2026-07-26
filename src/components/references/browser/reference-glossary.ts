import { REFERENCE_GLOSSARY } from './reference-glossary-data';

export { REFERENCE_GLOSSARY };

/** Per-domain flavor for domain cards and classes. */
const DOMAIN_TOOLTIPS: Record<string, string> = {
  Arcana:
    'Arcana domain — raw magical power, arcane spells, and reality-bending effects.',
  Blade:
    'Blade domain — martial prowess, weapon mastery, and deadly combat techniques.',
  Bone: 'Bone domain — endurance, resilience, and surviving against the odds.',
  Codex: 'Codex domain — knowledge, lore, and learned magical theory.',
  Grace: 'Grace domain — charm, performance, and social influence.',
  Midnight:
    'Midnight domain — shadow, secrecy, and powers that thrive in darkness.',
  Sage: 'Sage domain — nature, healing, and harmony with the living world.',
  Splendor: 'Splendor domain — light, radiance, and divine or holy power.',
  Valor: 'Valor domain — courage, protection, and defending others.',
};

/** Adversary role descriptions for tooltips. */
const ADVERSARY_ROLE_TOOLTIPS: Record<string, string> = {
  Bruiser: 'Bruiser — tough and hits hard. Stays in melee and soaks damage.',
  Horde:
    'Horde — many weak creatures acting as one unit. Dangerous in numbers.',
  Leader: 'Leader — commands and summons other adversaries. Priority target.',
  Minion: 'Minion — goes down quickly but can swarm the party.',
  Ranged: 'Ranged — fragile up close but dangerous at distance.',
  Skulk: 'Skulk — ambushes, exploits openings, and fights dirty.',
  Social: 'Social — challenge resolved through conversation, not just combat.',
  Solo: 'Solo — a boss-level threat meant to challenge the whole party.',
  Standard: 'Standard — rank-and-file enemy representative of its group.',
  Support: 'Support — buffs allies and debuffs or disrupts players.',
};

/** Environment type descriptions. */
const ENVIRONMENT_TYPE_TOOLTIPS: Record<string, string> = {
  Exploration:
    'Exploration environment — discovering places, secrets, and hazards.',
  Event: 'Event environment — something happens that changes the scene.',
  Social:
    'Social environment — negotiation, persuasion, and interpersonal conflict.',
  Traversal:
    'Traversal environment — moving through difficult or dangerous terrain.',
};

/** Inventory rarity descriptions. */
const RARITY_TOOLTIPS: Record<string, string> = {
  Common: 'Common rarity — widely available in shops and markets.',
  Uncommon: 'Uncommon rarity — harder to find; may require a specialty vendor.',
  Rare: 'Rare rarity — seldom seen; often quest rewards or major loot.',
  Legendary:
    'Legendary rarity — unique or nearly unique; campaign-defining items.',
};

/** Card type descriptions. */
const CARD_TYPE_TOOLTIPS: Record<string, string> = {
  Spell: 'Spell — magical effect you cast, usually costing Hope or Stress.',
  Ability: 'Ability — non-spell power such as a martial technique or talent.',
  Grimoire:
    'Grimoire — a book of spells; learning from it grants multiple spells.',
};

/** Label hints — hover the field name in stat grids. */
export const HINT = {
  tier: 'Power band (1–4) for this content.',
  hp: 'Hit points — physical harm this adversary can take.',
  stress: 'Stress slots — strain before becoming Vulnerable.',
  difficulty: 'Target number to affect or overcome this.',
  thresholds: 'How many HP damage marks per hit (1–3; optional Massive = 4).',
  evasion: 'How hard this character is to hit.',
  armorScore: 'Armor Score — usually your Armor Slot count from this armor.',
  trait: 'Trait added to your attack roll with this weapon.',
  range: 'How far this weapon or attack can reach.',
  burden: 'How many hands this weapon occupies in your loadout.',
  damage: 'Damage dice (× Proficiency) rolled on a successful hit.',
  domain: 'Magic or martial school this belongs to.',
  hope: 'Hope spent to activate an effect.',
  role: 'How this adversary behaves in combat.',
  recall: 'Stress cost to swap this card between vault and loadout mid-scene.',
  activation: 'Hope or Stress spent to activate this card.',
  attackMod: 'Bonus on the attack roll (d20 for adversaries).',
  attackName: 'Name of this attack action.',
  experiences:
    'Specialties the GM can add with 1 Fear to a roll or Difficulty.',
  features: 'Special abilities, passives, and reactions.',
  impulses: 'Scene pressures that drive GM moves here.',
  cardLevel: 'Minimum character level to take this card.',
  cardType: 'Kind of domain card — Spell, Ability, or Grimoire.',
  rarity: 'How uncommon this item is.',
  charges: 'Uses before the item is depleted.',
  recharge: 'When spent charges return.',
  majorThreshold: 'Damage at or above Major marks 2 HP.',
  severeThreshold: 'Damage at or above Severe marks 3 HP.',
  usageType: 'How often you can use this item.',
  category: 'What kind of inventory item this is.',
} as const;

export function getDomainTooltip(domain: string): string {
  return (
    DOMAIN_TOOLTIPS[domain] ??
    `${domain} domain — spells, abilities, and techniques from this school.`
  );
}

export function getAdversaryRoleTooltip(role: string): string {
  return (
    ADVERSARY_ROLE_TOOLTIPS[role] ??
    `${role} adversary — see SRD for how this role fights.`
  );
}

export function getEnvironmentTypeTooltip(type: string): string {
  return (
    ENVIRONMENT_TYPE_TOOLTIPS[type] ??
    `${type} environment — a ${type.toLowerCase()} scene for the GM.`
  );
}

export function getRarityTooltip(rarity: string): string {
  return (
    RARITY_TOOLTIPS[rarity] ?? `${rarity} rarity — ${REFERENCE_GLOSSARY.rarity}`
  );
}

export function getCardTypeTooltip(type: string): string {
  return (
    CARD_TYPE_TOOLTIPS[type] ?? `${type} — a ${type.toLowerCase()} domain card.`
  );
}

export function getGmMoveCategoryTooltip(
  category: 'soft' | 'medium' | 'hard'
): string {
  const map = {
    soft: REFERENCE_GLOSSARY.gmMoveSoft,
    medium: REFERENCE_GLOSSARY.gmMoveMedium,
    hard: REFERENCE_GLOSSARY.gmMoveHard,
  };
  return map[category];
}

export {
  getAdversaryDamageValueHint,
  getAdversaryThresholdsValueHint,
  getAttackModifierHint,
  getCardLevelValueHint,
  getMajorThresholdValueHint,
  getSevereThresholdValueHint,
  getTierValueHint,
  getWeaponDamageValueHint,
} from './reference-value-hints';
