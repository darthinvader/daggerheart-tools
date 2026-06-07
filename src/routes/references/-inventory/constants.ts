import { REFERENCE_GLOSSARY } from '@/components/references/browser';

export const categoryLabels: Record<string, string> = {
  utility: 'Utility Item',
  consumable: 'Consumable',
  potion: 'Potion',
  relic: 'Relic',
  'weapon-mod': 'Weapon Mod',
  'armor-mod': 'Armor Mod',
  recipe: 'Recipe',
};

export const categoryTooltips: Record<string, string> = {
  utility: REFERENCE_GLOSSARY.utilityItem,
  consumable: REFERENCE_GLOSSARY.consumable,
  potion:
    'Potions are magical drinks — use them for healing, buffs, or other one-shot effects.',
  relic: REFERENCE_GLOSSARY.relic,
  'weapon-mod': REFERENCE_GLOSSARY.modification,
  'armor-mod': REFERENCE_GLOSSARY.modification,
  recipe: REFERENCE_GLOSSARY.recipe,
};

export const categoryColorStripe: Record<string, string> = {
  utility: 'bg-cyan-500',
  consumable: 'bg-green-500',
  potion: 'bg-pink-500',
  relic: 'bg-amber-400',
  'weapon-mod': 'bg-red-500',
  'armor-mod': 'bg-slate-500',
  recipe: 'bg-purple-500',
};

export const categoryOrder = [
  'utility',
  'consumable',
  'potion',
  'relic',
  'weapon-mod',
  'armor-mod',
  'recipe',
] as const;
