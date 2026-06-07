import type { GMMove } from '@/lib/data/gm-moves';

import { categoryLabels, categoryWhenToUse } from './constants';

export function getMoveId(move: GMMove): string {
  return move.id;
}

export function getGMMoveSearchText(move: GMMove) {
  return [
    move.name,
    move.description,
    categoryWhenToUse[move.category],
    ...(move.examples ?? []),
  ]
    .join(' ')
    .toLowerCase();
}

export function getGMMoveCopyText(move: GMMove): string {
  const lines: string[] = [];
  lines.push(move.name);
  lines.push(`${categoryLabels[move.category]} Move`);
  lines.push('');
  lines.push(move.description);
  if (move.examples && move.examples.length > 0) {
    lines.push('');
    lines.push('Examples:');
    lines.push(...move.examples.map(e => `• ${e}`));
  }
  return lines.join('\n');
}

export function filterGmMoves(
  items: GMMove[],
  search: string,
  activeFilters: Set<string>
) {
  const activeCategories = new Set<string>();
  for (const id of activeFilters) {
    const [, value] = id.split(':');
    if (value) activeCategories.add(value);
  }
  return items.filter(move => {
    if (activeCategories.size > 0 && !activeCategories.has(move.category))
      return false;
    if (!search) return true;
    return getGMMoveSearchText(move).includes(search.toLowerCase());
  });
}
