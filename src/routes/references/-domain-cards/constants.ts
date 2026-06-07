export const domainColors: Record<
  string,
  { gradient: string; bg: string; text: string; border: string }
> = {
  Arcana: {
    gradient: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-500/10',
    text: 'text-violet-700 dark:text-violet-400',
    border: 'border-violet-500/30',
  },
  Blade: {
    gradient: 'from-red-500 to-rose-600',
    bg: 'bg-red-500/10',
    text: 'text-red-700 dark:text-red-400',
    border: 'border-red-500/30',
  },
  Bone: {
    gradient: 'from-stone-500 to-slate-600',
    bg: 'bg-stone-500/10',
    text: 'text-stone-700 dark:text-stone-400',
    border: 'border-stone-500/30',
  },
  Codex: {
    gradient: 'from-amber-500 to-yellow-600',
    bg: 'bg-amber-500/10',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
  Grace: {
    gradient: 'from-pink-500 to-rose-600',
    bg: 'bg-pink-500/10',
    text: 'text-pink-700 dark:text-pink-400',
    border: 'border-pink-500/30',
  },
  Midnight: {
    gradient: 'from-indigo-600 to-purple-800',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-700 dark:text-indigo-400',
    border: 'border-indigo-500/30',
  },
  Sage: {
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-500/30',
  },
  Splendor: {
    gradient: 'from-yellow-400 to-amber-500',
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-700 dark:text-yellow-400',
    border: 'border-yellow-500/30',
  },
  Valor: {
    gradient: 'from-orange-500 to-red-600',
    bg: 'bg-orange-500/10',
    text: 'text-orange-700 dark:text-orange-400',
    border: 'border-orange-500/30',
  },
};

export const defaultDomainColor = {
  gradient: 'from-gray-500 to-slate-600',
  bg: 'bg-gray-500/10',
  text: 'text-gray-700 dark:text-gray-400',
  border: 'border-gray-500/30',
};

export const cardTypeColors: Record<string, string> = {
  Spell: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30',
  Ability:
    'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30',
  Grimoire:
    'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
};

export const levelColors: Record<number, string> = {
  1: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  2: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  3: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
  4: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
  5: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
  6: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
  7: 'bg-amber-500/20 text-amber-700 dark:text-amber-400',
  8: 'bg-amber-500/20 text-amber-700 dark:text-amber-400',
  9: 'bg-red-500/20 text-red-700 dark:text-red-400',
  10: 'bg-red-500/20 text-red-700 dark:text-red-400',
};
