/**
 * Fight Builder Wizard — pure helpers + shared types/constants.
 *
 * Battle-points math is delegated here so the wizard component and its
 * sub-views stay declarative. `getEncounterSuggestions` builds the
 * deterministic "Boss / Standard / Swarm" presets per party tier.
 */
import { ADVERSARIES } from '@/lib/data/adversaries';
import type { Adversary } from '@/lib/schemas/adversaries';

export const DIFFICULTY_MODIFIERS: Record<
  string,
  { label: string; modifier: number; color: string }
> = {
  trivial: { label: 'Trivial', modifier: -4, color: 'text-emerald-500' },
  easy: { label: 'Easy', modifier: -2, color: 'text-green-500' },
  standard: { label: 'Standard', modifier: 0, color: 'text-blue-500' },
  challenging: { label: 'Challenging', modifier: 2, color: 'text-amber-500' },
  deadly: { label: 'Deadly', modifier: 4, color: 'text-red-500' },
};

export type DifficultyKey = keyof typeof DIFFICULTY_MODIFIERS;

export interface SelectedAdversary {
  adversary: Adversary;
  count: number;
}

export interface EncounterSuggestion {
  name: string;
  description: string;
  adversaries: SelectedAdversary[];
}

export function addAdversarySelection(
  prev: SelectedAdversary[],
  adversary: Adversary
): SelectedAdversary[] {
  const existing = prev.find(s => s.adversary.name === adversary.name);
  if (existing) {
    return prev.map(s =>
      s.adversary.name === adversary.name ? { ...s, count: s.count + 1 } : s
    );
  }
  return [...prev, { adversary, count: 1 }];
}

export function removeAdversarySelection(
  prev: SelectedAdversary[],
  name: string
): SelectedAdversary[] {
  const existing = prev.find(s => s.adversary.name === name);
  if (existing && existing.count > 1) {
    return prev.map(s =>
      s.adversary.name === name ? { ...s, count: s.count - 1 } : s
    );
  }
  return prev.filter(s => s.adversary.name !== name);
}

export function getEncounterSuggestions({
  partyTier,
  pcCount,
}: {
  partyTier: Adversary['tier'];
  pcCount: number;
}): EncounterSuggestion[] {
  const tierAdversaries = ADVERSARIES.filter(adv => adv.tier === partyTier);
  const solos = tierAdversaries.filter(adv => adv.role === 'Solo');
  const standards = tierAdversaries.filter(
    adv => adv.role === 'Standard' || adv.role === 'Bruiser'
  );
  const minions = tierAdversaries.filter(
    adv => adv.role === 'Minion' || adv.role === 'Horde'
  );

  const suggestions: EncounterSuggestion[] = [];

  if (solos.length > 0) {
    const solo = solos[0];
    suggestions.push({
      name: 'Boss Battle',
      description: '1 Solo adversary for a climactic fight',
      adversaries: [{ adversary: solo, count: 1 }],
    });
  }

  if (standards.length > 0 && minions.length > 0) {
    const std = standards[0];
    const min = minions[0];
    suggestions.push({
      name: 'Standard Encounter',
      description: '2 Standards + Minions for dynamic combat',
      adversaries: [
        { adversary: std, count: 2 },
        { adversary: min, count: Math.max(1, pcCount - 2) },
      ],
    });
  }

  if (minions.length > 0) {
    const min = minions[0];
    suggestions.push({
      name: 'Swarm Encounter',
      description: 'Many weak foes for action-economy fun',
      adversaries: [{ adversary: min, count: Math.max(4, pcCount * 2) }],
    });
  }

  return suggestions;
}

export function getSelectedCount(
  selectedAdversaries: SelectedAdversary[]
): number {
  return selectedAdversaries.reduce((sum, entry) => sum + entry.count, 0);
}
