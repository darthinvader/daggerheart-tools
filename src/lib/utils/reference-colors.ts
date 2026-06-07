/** Domain badge classes for reference browsers. */
export const domainBadgeColors: Record<string, string> = {
  Arcana:
    'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/30',
  Blade: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30',
  Bone: 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/30',
  Codex:
    'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Grace: 'bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/30',
  Midnight:
    'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30',
  Sage: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  Splendor:
    'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30',
  Valor:
    'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30',
};

/** Weapon trait badge classes. */
export const traitBadgeColors: Record<string, string> = {
  Agility:
    'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30',
  Strength: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30',
  Finesse: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30',
  Instinct:
    'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30',
  Presence:
    'bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/30',
  Knowledge:
    'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30',
};

/** Inventory rarity badge classes. */
export const rarityBadgeColors: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Common: {
    bg: 'bg-gray-500/10',
    text: 'text-gray-700 dark:text-gray-400',
    border: 'border-gray-500/30',
  },
  Uncommon: {
    bg: 'bg-green-500/10',
    text: 'text-green-700 dark:text-green-400',
    border: 'border-green-500/30',
  },
  Rare: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-700 dark:text-blue-400',
    border: 'border-blue-500/30',
  },
  Legendary: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
};

export const defaultRarityBadgeColor = rarityBadgeColors.Common;
