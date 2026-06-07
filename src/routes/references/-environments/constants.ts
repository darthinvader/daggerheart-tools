import type { Environment } from '@/lib/schemas/environments';

export const typeOrder: Environment['type'][] = [
  'Exploration',
  'Event',
  'Social',
  'Traversal',
];

export const typeColors: Record<Environment['type'], string> = {
  Exploration: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/40',
  Event: 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40',
  Social:
    'bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-500/40',
  Traversal:
    'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
};

export const defaultBadgeColor = 'bg-muted/50 text-foreground border-border';
