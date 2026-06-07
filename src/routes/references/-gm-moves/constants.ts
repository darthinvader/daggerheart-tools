import { GM_MOVE_CATEGORIES, type GMMove } from '@/lib/data/gm-moves';

export const categoryOrder: GMMove['category'][] = ['soft', 'medium', 'hard'];

export const categoryColors: Record<GMMove['category'], string> = {
  soft: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  medium:
    'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
  hard: 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/40',
};

export const categoryLabels: Record<GMMove['category'], string> = {
  soft: 'Soft',
  medium: 'Medium',
  hard: 'Hard',
};

export const categoryWhenToUse: Record<GMMove['category'], string> =
  GM_MOVE_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat.whenToUse;
      return acc;
    },
    {} as Record<GMMove['category'], string>
  );
