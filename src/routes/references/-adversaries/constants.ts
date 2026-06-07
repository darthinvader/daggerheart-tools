export const ADVERSARY_ROLES = [
  'Bruiser',
  'Horde',
  'Leader',
  'Minion',
  'Ranged',
  'Skulk',
  'Social',
  'Solo',
  'Standard',
  'Support',
] as const;

export const defaultBadgeColor = 'bg-muted/50 text-foreground border-border';

export const FEATURE_TYPE_STYLES: Record<string, string> = {
  Passive: 'bg-muted/60 text-muted-foreground border-border',
  Action: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
  Reaction:
    'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
};
