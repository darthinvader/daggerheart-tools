import type { LucideIcon } from 'lucide-react';
import { Calendar, Library, Map, Pencil, Sword, User } from 'lucide-react';

import type { NoteCategory } from './types';

export const NOTE_CATEGORIES: {
  value: NoteCategory;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: 'general', label: 'General', icon: Pencil },
  { value: 'session', label: 'Session', icon: Calendar },
  { value: 'npc', label: 'NPC', icon: User },
  { value: 'location', label: 'Location', icon: Map },
  { value: 'quest', label: 'Quest', icon: Sword },
  { value: 'lore', label: 'Lore', icon: Library },
];

export function getNoteCategory(
  value: NoteCategory
): (typeof NOTE_CATEGORIES)[number] | undefined {
  return NOTE_CATEGORIES.find(category => category.value === value);
}
