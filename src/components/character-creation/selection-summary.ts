import type { CharacterSheetState } from '@/components/character-sheet/types';

import type { CreationSectionId } from './creation-validation';

const TRAIT_LABELS: Record<string, string> = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

function classSummary(state: CharacterSheetState): string | null {
  const selection = state.classSelection;
  if (!selection?.className) return null;
  return selection.subclassName
    ? `${selection.className} · ${selection.subclassName}`
    : selection.className;
}

function companionSummary(state: CharacterSheetState): string | null {
  const companion = state.companion;
  if (!companion?.name?.trim()) return null;
  return companion.type?.trim()
    ? `${companion.name} · ${companion.type}`
    : companion.name;
}

function ancestrySummary(state: CharacterSheetState): string | null {
  const selection = state.ancestry;
  if (!selection) return null;
  switch (selection.mode) {
    case 'standard':
      return selection.ancestry?.name ?? null;
    case 'mixed':
      return (
        selection.mixedAncestry?.name?.trim() ||
        selection.mixedAncestry?.parentAncestries?.join('-') ||
        null
      );
    case 'homebrew':
      return selection.homebrew?.name ?? null;
    case 'custom':
      return selection.custom?.name ?? null;
  }
}

function communitySummary(state: CharacterSheetState): string | null {
  const selection = state.community;
  if (!selection) return null;
  if (selection.mode === 'standard') return selection.community?.name ?? null;
  if (selection.mode === 'homebrew') return selection.homebrew?.name ?? null;
  return selection.custom?.name ?? null;
}

function traitsSummary(state: CharacterSheetState): string | null {
  const parts = Object.entries(state.traits)
    .filter(([, trait]) => trait.value !== 0)
    .map(([key, trait]) => {
      const sign = trait.value > 0 ? '+' : '−';
      return `${TRAIT_LABELS[key] ?? key} ${sign}${Math.abs(trait.value)}`;
    });
  return parts.length > 0 ? parts.join(' · ') : null;
}

function identitySummary(state: CharacterSheetState): string | null {
  const name = state.identity?.name?.trim();
  if (!name || name.toLowerCase() === 'new character') return null;
  return name;
}

function experiencesSummary(state: CharacterSheetState): string | null {
  const names = (state.experiences?.items ?? [])
    .map(experience => experience.name.trim())
    .filter(Boolean);
  return names.length > 0 ? names.join(' · ') : null;
}

function equipmentSummary(state: CharacterSheetState): string | null {
  const { equipment } = state;
  const parts: string[] = [];
  if (equipment.useCombatWheelchair) {
    if (equipment.combatWheelchair?.name)
      parts.push(equipment.combatWheelchair.name);
  } else {
    if (equipment.primaryWeapon?.name) parts.push(equipment.primaryWeapon.name);
    if (equipment.secondaryWeapon?.name)
      parts.push(equipment.secondaryWeapon.name);
  }
  if (equipment.armor?.name) parts.push(equipment.armor.name);
  return parts.length > 0 ? parts.join(' · ') : null;
}

function domainsSummary(state: CharacterSheetState): string | null {
  const names = [
    ...(state.loadout?.activeCards ?? []),
    ...(state.loadout?.vaultCards ?? []),
  ]
    .map(card => card.name)
    .filter(Boolean);
  return names.length > 0 ? names.join(' · ') : null;
}

/** Short "what you picked" line shown under each section in the sidebar. */
export function getCreationSelectionSummaries(
  state: CharacterSheetState
): Record<CreationSectionId, string | null> {
  return {
    class: classSummary(state),
    companion: companionSummary(state),
    ancestry: ancestrySummary(state),
    community: communitySummary(state),
    traits: traitsSummary(state),
    identity: identitySummary(state),
    experiences: experiencesSummary(state),
    equipment: equipmentSummary(state),
    domains: domainsSummary(state),
  };
}
