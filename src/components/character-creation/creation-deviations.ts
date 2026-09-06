import type { CharacterSheetState } from '@/components/character-sheet/types';
import { detectNonStandardTraitDistribution } from '@/lib/character-sheet/rule-deviations';

import type { CreationSectionId } from './creation-validation';
import { hasValidEquipment } from './creation-validation';

export interface CreationDeviation {
  section: CreationSectionId;
  message: string;
}

function getExperienceDeviations(
  state: CharacterSheetState
): CreationDeviation[] {
  const items = state.experiences?.items ?? [];
  const deviations: CreationDeviation[] = [];
  if (items.length !== 2) {
    deviations.push({
      section: 'experiences',
      message: `The SRD starts with exactly two experiences — you have ${items.length}.`,
    });
  }
  if (items.some(exp => exp.value !== 2)) {
    deviations.push({
      section: 'experiences',
      message: 'Each starting experience is +2 in the SRD.',
    });
  }
  if (items.some(exp => !exp.name.trim())) {
    deviations.push({
      section: 'experiences',
      message: 'Every experience needs a name.',
    });
  }
  return deviations;
}

function getDomainDeviations(state: CharacterSheetState): CreationDeviation[] {
  const cards = [
    ...(state.loadout?.activeCards ?? []),
    ...(state.loadout?.vaultCards ?? []),
  ];
  const deviations: CreationDeviation[] = [];
  if (cards.length < 2) {
    deviations.push({
      section: 'domains',
      message: `Level 1 characters start with two domain cards — you have ${cards.length}.`,
    });
  }
  if (cards.some(card => card.level > 1)) {
    deviations.push({
      section: 'domains',
      message: 'Level 1 characters can only take level 1 domain cards.',
    });
  }
  const classDomains = state.classSelection?.domains;
  if (classDomains && cards.some(card => !classDomains.includes(card.domain))) {
    deviations.push({
      section: 'domains',
      message: 'One or more cards are outside your class domains.',
    });
  }
  return deviations;
}

/** Non-blocking SRD advisories for advanced creation — soft warnings, not gates. */
export function getCreationDeviations(
  state: CharacterSheetState
): CreationDeviation[] {
  const deviations: CreationDeviation[] = [];

  if (!state.classSelection?.className || !state.classSelection?.subclassName) {
    deviations.push({
      section: 'class',
      message: 'Pick a class and subclass.',
    });
  }
  if (!state.ancestry) {
    deviations.push({ section: 'ancestry', message: 'No ancestry chosen.' });
  }
  if (!state.community) {
    deviations.push({ section: 'community', message: 'No community chosen.' });
  }

  for (const trait of detectNonStandardTraitDistribution(
    Object.values(state.traits),
    state.progression.currentLevel
  )) {
    deviations.push({ section: 'traits', message: trait.message });
  }

  deviations.push(...getExperienceDeviations(state));

  if (!hasValidEquipment(state)) {
    deviations.push({
      section: 'equipment',
      message:
        'Starting gear is incomplete — the SRD expects a primary weapon, armor, and a secondary weapon for one-handed primaries.',
    });
  }

  deviations.push(...getDomainDeviations(state));

  return deviations;
}
