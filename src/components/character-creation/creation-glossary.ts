import { REFERENCE_GLOSSARY } from '@/components/references/browser/reference-glossary';

/**
 * Beginner glossary for the character-creation page (starter mode).
 * Reuses the SRD-aligned reference glossary where an entry already exists;
 * creation-only concepts are defined here.
 */
export const CREATION_GLOSSARY = {
  class:
    'Your class is your hero\u2019s calling — Bard, Druid, Guardian, Ranger, Rogue, Seraph, Sorcerer, Warrior, or Wizard. It sets your two domains, suggested starting gear, and class features.',
  subclass: REFERENCE_GLOSSARY.subclass,
  domains: REFERENCE_GLOSSARY.domain,
  domainCard:
    'Domain cards are the powers you gain as you level — abilities, spells, and grimoires from your class\u2019s two domains. At level 1 you start with two of them.',
  cardType: REFERENCE_GLOSSARY.cardType,
  loadout:
    'Your loadout is your set of five active domain cards — the ones ready to use in play. Cards beyond those wait in your vault.',
  vault:
    'Your vault holds domain cards you own but aren\u2019t actively using. Swapping cards between vault and loadout is free during downtime; mid-scene it costs Stress equal to the card\u2019s Recall Cost.',
  recallCost:
    'Stress marked to swap this card from your vault into your loadout immediately. Swapping during downtime is free.',
  ancestry:
    'Your ancestry is the people your hero descends from — elf, dwarf, human, and more. Each ancestry grants two features (special abilities).',
  ancestryStandardTab:
    'Official SRD ancestries — pick one people for your hero and take both of its features.',
  mixedAncestry:
    'A hero descended from two ancestries. Take the FIRST feature from one ancestry and the SECOND feature from the other, then describe your heritage however you like — “goblin-orc”, or a name of your own.',
  community:
    'The culture or environment your character grew up in — Highborne, Wanderborne, and so on. Each grants a community feature that comes up in play.',
  experience:
    'A specialty from your backstory, like “Survivalist” or “Silver Tongue”. When it applies to a roll, spend a Hope to add its bonus. You start with two experiences at +2.',
  traits: REFERENCE_GLOSSARY.trait,
  hope: REFERENCE_GLOSSARY.hope,
  evasion: REFERENCE_GLOSSARY.evasion,
  primaryWeapon:
    'Your main weapon. A two-handed primary fills both hands; a one-handed primary leaves room for a secondary weapon.',
  secondaryWeapon:
    'An off-hand weapon you can carry when your primary weapon is one-handed (Burden 1).',
  burden: REFERENCE_GLOSSARY.burden,
  tier: REFERENCE_GLOSSARY.tier,
  armor: REFERENCE_GLOSSARY.armorScore,
  gold: 'Gold is tracked in handfuls — 10 handfuls make a bag, 10 bags make a chest. New characters start with one handful.',
  companion:
    'Beastbound rangers bond with an animal companion that fights at their side. Give it a name, a type, two experiences, and a standard attack.',
} as const;
