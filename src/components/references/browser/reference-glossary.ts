/**
 * Beginner-friendly Daggerheart SRD glossary for reference browser tooltips.
 * Label hints explain field names; value helpers explain specific values.
 */

export const REFERENCE_GLOSSARY = {
  // ─── Core resources ───
  hope: 'Hope is your hero resource. You gain it when the Hope die beats the Fear die on action rolls. Spend Hope to help allies, use Experiences, trigger class Hope Features, or fund a Tag Team roll. You can hold up to 6 Hope.',
  stress:
    'Stress tracks strain — fear, pain, exhaustion, or pushing yourself. Mark Stress to power abilities, cast spells, or accept consequences. If you must mark Stress but have none left, mark 1 HP instead. When all Stress slots are full, you become Vulnerable.',
  hp: 'Hit Points (HP) track physical harm. Compare incoming damage to your Major and Severe thresholds to see how many HP to mark. When your last HP is marked, you must make a death move.',
  fear: 'Fear is the GM resource, gained when the Fear die beats the Hope die. The GM spends Fear to spotlight adversaries, add Experiences, and trigger Fear Features (caps at 12).',
  evasion:
    'Evasion is how hard you are to hit. Adversaries roll d20 + Attack Modifier and must meet or beat your Evasion to deal damage. Higher Evasion = harder to hit.',
  difficulty:
    'Difficulty is the target on 2d12 + trait action rolls. For adversaries it works like Evasion — PCs need this total to hit. For environments it is the bar to overcome scene challenges.',
  thresholds:
    'Damage thresholds set how many HP you mark per hit. Less than Major → 1 HP. ≥ Major and < Severe → 2 HP. ≥ Severe → 3 HP. Same rules for PCs and adversaries. Optional Massive: ≥ 2× Severe → 4 HP.',
  armorScore:
    'Armor Score on this armor (often equals Armor Slots). Spend marked slots after a hit to reduce damage by one threshold step. Slots restore on rests.',
  proficiency:
    'Proficiency is how many weapon damage dice you roll on a hit (starts at 1). It increases at levels 2, 5, and 8.',

  // ─── Character building ───
  tier: 'Tier measures power level (1–4). Higher tiers mean stronger equipment, tougher adversaries, and more advanced content. Characters also advance through tiers as they level.',
  trait:
    'Traits are your six core stats: Agility, Strength, Finesse, Instinct, Presence, and Knowledge. Add the relevant trait when you make an action roll or attack.',
  domain:
    'Domains are schools of magic and martial arts. Your class grants access to specific domains; domain cards are spells, abilities, and grimoires from those domains.',
  cardLevel:
    'The minimum character level required to take this domain card when leveling up.',
  cardType:
    'Spell = magical effect, often costing Hope or Stress. Ability = non-spell power or technique. Grimoire = book of spells you can learn from.',
  ancestryFeature:
    'An ancestry feature is a special ability every character of this ancestry gets. You pick one ancestry at character creation.',
  ancestryPrimary:
    'Your primary ancestry feature — the main mechanical benefit of this ancestry. Usually the more impactful of the two features.',
  ancestrySecondary:
    'Your secondary ancestry feature — an additional ability that complements the primary feature.',
  communityFeature:
    'A community feature reflects where your character grew up — culture, upbringing, and shared experiences that grant a unique ability.',
  classFeature:
    'Class features are abilities unique to your class. Some are always on; others cost Hope or Stress or trigger on specific roll outcomes.',
  hopeFeature:
    'Every class has a Hope Feature — a signature power you activate by spending Hope. This is often a defining part of how your class plays.',
  hopeCost:
    'Hope spent to activate this card or ability. Hope is gained on action rolls when the Hope die beats the Fear die — you can hold up to 6.',
  stressCost:
    'Stress marked to activate this card or ability. Stress tracks strain; if you have none left when you must mark Stress, mark 1 HP instead.',
  subclass:
    'A subclass is a specialization within your class, chosen at level 1. It adds features at specific levels and may define your spellcasting trait.',
  spellcastTrait:
    'The trait you use when making spellcasting rolls for this subclass (e.g., Knowledge for a Wizard, Presence for a Bard).',
  featureTypeFoundation:
    'Foundation features are gained early and establish your subclass identity.',
  featureTypeSpecialization:
    'Specialization features deepen your subclass at mid levels.',
  featureTypeMastery:
    'Mastery features are capstone-level subclass powers at high level.',
  featureTypeActive:
    'Active features must be triggered — they are not always on.',
  backgroundQuestions:
    'Questions to answer about your character past — use them to flesh out who you are before the adventure begins.',
  connections:
    'Suggested relationships between your character and other party members to build party chemistry.',

  // ─── Equipment ───
  damage:
    'On a hit, roll your weapon or spell damage dice (weapon damage × Proficiency) plus modifiers. Compare the total to thresholds to mark HP. Physical and magic types matter for resistance, immunity, and direct damage.',
  range:
    'How far away you can attack. Melee = arm reach. Very Close = a few paces. Close = across a room. Far = across a field. Very Far = near the limit of sight.',
  burden:
    'Burden is how many hands a weapon occupies. It decides whether you can also equip a secondary weapon or shield.',
  physicalDamage:
    'Physical damage — mundane harm from weapons, claws, fire, and similar sources. Armor Slots can reduce it by one threshold step unless it is direct damage.',
  magicDamage:
    'Magic damage — harm from spells and supernatural effects. Compare to thresholds; Armor Slots usually apply unless damage is direct or your armor restricts a type.',

  // ─── Adversaries ───
  adversaryRole:
    'Combat role shapes how this enemy fights. Bruisers hit hard, Skulks ambush, Leaders command minions, Solos are boss fights, etc.',
  adversaryTier:
    'Challenge tier for this adversary. Match adversary tier to party level and encounter difficulty.',
  adversaryAttack:
    'The adversary primary attack: modifier to hit, weapon name, range, and damage on a success.',
  adversaryExperiences:
    'Experiences are specialties (+2 or more). The GM spends 1 Fear to add an Experience to this adversary’s Difficulty or d20 roll.',
  adversaryFeatures:
    'Special abilities, passives, and actions unique to this adversary.',
  motivesAndTactics:
    'What drives this adversary and how it behaves in a fight — use this to run it at the table.',
  attackModifier:
    'Added to the adversary d20 attack roll against a PC’s Evasion. A +3 means d20 + 3 to hit.',

  // ─── Environments ───
  environmentType:
    'Exploration = discovery scenes. Event = something happens. Social = conversation and negotiation. Traversal = moving through space.',
  impulses:
    'Impulses are pressures that push the scene forward — reasons the environment might create trouble or opportunity.',
  potentialAdversaries:
    'Creatures or NPCs that might appear in this environment when the GM introduces danger.',

  // ─── GM moves ───
  gmMoveCategory:
    'Soft moves give warnings and chances to react. Medium moves raise tension with clear consequences. Hard moves change the scene immediately.',
  gmMoveSoft:
    'Soft moves: show how the world reacts, ask questions, let NPCs act on motives — players get a chance to respond before things get worse.',
  gmMoveMedium:
    'Medium moves: introduce consequences, spotlight danger, or escalate tension — challenges are real but not scene-ending.',
  gmMoveHard:
    'Hard moves: immediate, direct consequences — the situation changes significantly and players must deal with it now.',

  // ─── Inventory items ───
  rarity:
    'How uncommon the item is — affects availability in shops and loot tables.',
  utilityItem:
    'Utility items provide non-combat benefits — tools, kits, and gear for exploration and downtime.',
  consumable:
    'Consumables are used up when activated — potions, powders, single-use items.',
  relic:
    'Relics are powerful magic items with unique properties, often tied to experiences or traits.',
  modification:
    'Modifications alter existing equipment — add traits, features, or bonuses to weapons and armor.',
  recipe:
    'A crafting recipe — lists materials, instructions, and downtime needed to create an item.',
  charges:
    'How many times you can use this item before it is depleted or must recharge.',
  recharge:
    'When and how the item regains uses — often after a rest or downtime.',
  downtime:
    'Downtime activities happen between adventures — crafting, training, recovering.',
  usageType:
    'How often you can use this item — unlimited, once per rest, limited charges, etc.',

  // ─── UI chrome ───
  sortName: 'Sort alphabetically by name.',
  sortTier: 'Sort by tier (power level), then name.',
  sortDomain: 'Sort by magical domain, then name.',
  sortLevel: 'Sort by card level, then name.',
  compare:
    'Add to the compare tray — view up to four items side by side to decide between options.',
  search:
    'Search by name or keywords. On desktop, press / to jump to this field.',
} as const;

/** Per-domain flavor for domain cards and classes. */
export const DOMAIN_TOOLTIPS: Record<string, string> = {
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
export const ADVERSARY_ROLE_TOOLTIPS: Record<string, string> = {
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
export const ENVIRONMENT_TYPE_TOOLTIPS: Record<string, string> = {
  Exploration:
    'Exploration environment — discovering places, secrets, and hazards.',
  Event: 'Event environment — something happens that changes the scene.',
  Social:
    'Social environment — negotiation, persuasion, and interpersonal conflict.',
  Traversal:
    'Traversal environment — moving through difficult or dangerous terrain.',
};

/** Inventory rarity descriptions. */
export const RARITY_TOOLTIPS: Record<string, string> = {
  Common: 'Common rarity — widely available in shops and markets.',
  Uncommon: 'Uncommon rarity — harder to find; may require a specialty vendor.',
  Rare: 'Rare rarity — seldom seen; often quest rewards or major loot.',
  Legendary:
    'Legendary rarity — unique or nearly unique; campaign-defining items.',
};

/** Card type descriptions. */
export const CARD_TYPE_TOOLTIPS: Record<string, string> = {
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
  CARD_LEVEL_HINTS,
  getAdversaryDamageValueHint,
  getAdversaryThresholdsValueHint,
  getAttackModifierHint,
  getCardLevelValueHint,
  getMajorThresholdValueHint,
  getSevereThresholdValueHint,
  getTierValueHint,
  getWeaponDamageValueHint,
  TIER_VALUE_HINTS,
} from './reference-value-hints';
