export const TIER_COLORS: Record<string, string> = {
  '1': 'text-green-600 dark:text-green-400 bg-green-500/20 border-green-500/30',
  '2': 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/20 border-yellow-500/30',
  '3': 'text-orange-600 dark:text-orange-400 bg-orange-500/20 border-orange-500/30',
  '4': 'text-red-600 dark:text-red-400 bg-red-500/20 border-red-500/30',
};

export const ROLE_ICONS: Record<string, string> = {
  Bruiser: '💪',
  Horde: '👥',
  Leader: '👑',
  Minion: '🐀',
  Ranged: '🎯',
  Skulk: '🥷',
  Social: '💬',
  Solo: '⭐',
  Standard: '⚔️',
  Support: '🛡️',
};

export const TYPE_ICONS: Record<string, string> = {
  Exploration: '🗺️',
  Social: '💬',
  Event: '⚡',
  Traversal: '🚶',
};

export const CORE_SCORE_CONFIG = [
  { key: 'agility', label: 'AGI', color: 'text-green-600 dark:text-green-400' },
  { key: 'strength', label: 'STR', color: 'text-red-600 dark:text-red-400' },
  { key: 'finesse', label: 'FIN', color: 'text-blue-600 dark:text-blue-400' },
  {
    key: 'instinct',
    label: 'INS',
    color: 'text-purple-600 dark:text-purple-400',
  },
  {
    key: 'presence',
    label: 'PRE',
    color: 'text-amber-600 dark:text-amber-400',
  },
  { key: 'knowledge', label: 'KNO', color: 'text-cyan-600 dark:text-cyan-400' },
] as const;
