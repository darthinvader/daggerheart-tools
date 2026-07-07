import type { CustomCategory } from '@/lib/schemas/calendar';

const BUILTIN_CATEGORY_COLORS: Record<string, string> = {
  session: '#8b5cf6',
  holiday: '#f59e0b',
  combat: '#ef4444',
  travel: '#3b82f6',
  downtime: '#22c55e',
  custom: '#6b7280',
};

const BUILTIN_CATEGORY_LABELS: Record<string, string> = {
  session: 'Session',
  holiday: 'Holiday',
  combat: 'Combat',
  travel: 'Travel',
  downtime: 'Downtime',
  custom: 'Custom',
};

export function getCategoryLabel(
  category: string,
  customCategories: readonly CustomCategory[]
): string {
  if (category in BUILTIN_CATEGORY_LABELS) {
    return BUILTIN_CATEGORY_LABELS[category];
  }
  return customCategories.find(c => c.id === category)?.name ?? category;
}

export function getCategoryColor(
  category: string,
  customCategories: readonly CustomCategory[]
): string {
  if (category in BUILTIN_CATEGORY_COLORS) {
    return BUILTIN_CATEGORY_COLORS[category];
  }
  return customCategories.find(c => c.id === category)?.color ?? '#6b7280';
}
