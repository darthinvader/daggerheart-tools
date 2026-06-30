import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import type { TraitsState } from '@/components/traits';
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';
import {
  getDefaultCharacterName,
  seedIdentityFromClass,
} from '@/lib/utils/class-identity-seed';

export type OnboardingStepId =
  | 'class'
  | 'companion'
  | 'ancestry'
  | 'community'
  | 'traits'
  | 'identity'
  | 'experiences'
  | 'equipment'
  | 'domains';

const ONBOARDING_STEP_ORDER: OnboardingStepId[] = [
  'class',
  'companion',
  'ancestry',
  'community',
  'traits',
  'identity',
  'experiences',
  'equipment',
  'domains',
];

export const OPTIONAL_ONBOARDING_STEPS: OnboardingStepId[] = ['identity'];

export function isBeastboundRanger(state: CharacterSheetState): boolean {
  const className = state.classSelection?.className?.toLowerCase() ?? '';
  const subclassName = state.classSelection?.subclassName?.toLowerCase() ?? '';
  return className.includes('ranger') && subclassName.includes('beastbound');
}

function getActiveOnboardingStepIds(
  state: CharacterSheetState
): OnboardingStepId[] {
  return isBeastboundRanger(state)
    ? ONBOARDING_STEP_ORDER
    : ONBOARDING_STEP_ORDER.filter(step => step !== 'companion');
}

function getRequiredOnboardingStepIds(
  state: CharacterSheetState
): OnboardingStepId[] {
  return getActiveOnboardingStepIds(state).filter(
    step => !OPTIONAL_ONBOARDING_STEPS.includes(step)
  );
}

function isAncestryComplete(selection: AncestrySelection): boolean {
  if (!selection) return false;
  if (selection.mode === 'standard') {
    return Boolean(selection.ancestry?.name);
  }
  if (selection.mode === 'mixed') {
    const mixed = selection.mixedAncestry;
    return Boolean(
      mixed?.name?.trim() &&
      (mixed.parentAncestries?.length ?? 0) >= 2 &&
      mixed.primaryFeature?.name &&
      mixed.secondaryFeature?.name
    );
  }
  if (selection.mode === 'homebrew') {
    const homebrew = selection.homebrew;
    return Boolean(
      homebrew?.name?.trim() &&
      homebrew.primaryFeature?.name?.trim() &&
      homebrew.secondaryFeature?.name?.trim()
    );
  }
  return false;
}

function isCommunityComplete(selection: CommunitySelection): boolean {
  if (!selection) return false;
  if (selection.mode === 'standard') {
    return Boolean(selection.community?.name);
  }
  if (selection.mode === 'homebrew') {
    const homebrew = selection.homebrew;
    return Boolean(homebrew?.name?.trim() && homebrew.feature?.name?.trim());
  }
  return false;
}

function hasValidTraitDistribution(traits: TraitsState): boolean {
  const values = Object.values(traits).map(trait => trait.value);
  const counts = {
    2: values.filter(v => v === 2).length,
    1: values.filter(v => v === 1).length,
    0: values.filter(v => v === 0).length,
    [-1]: values.filter(v => v === -1).length,
  };
  return (
    counts[2] === 1 && counts[1] === 2 && counts[0] === 2 && counts[-1] === 1
  );
}

function hasValidExperiences(state: CharacterSheetState): boolean {
  const items = state.experiences?.items ?? [];
  if (items.length !== 2) return false;
  return items.every(exp => exp.value === 2 && exp.name.trim().length > 0);
}

function hasValidEquipment(state: CharacterSheetState): boolean {
  const { equipment } = state;
  const hasPrimary = equipment.useCombatWheelchair
    ? Boolean(equipment.combatWheelchair)
    : Boolean(equipment.primaryWeapon);
  if (!hasPrimary) return false;
  if (!equipment.armor) return false;
  if (equipment.useCombatWheelchair) return true;
  const primaryBurden = equipment.primaryWeapon?.burden;
  if (primaryBurden === 'Two-Handed') return true;
  return Boolean(equipment.secondaryWeapon);
}

function hasValidLoadout(state: CharacterSheetState): boolean {
  const totalCards =
    (state.loadout?.activeCards?.length ?? 0) +
    (state.loadout?.vaultCards?.length ?? 0);
  return totalCards >= 2;
}

export function getOnboardingCompletion(
  state: CharacterSheetState
): Record<OnboardingStepId, boolean> {
  const isBeastbound = isBeastboundRanger(state);
  const hasCompanionDetails = Boolean(
    state.companion?.name?.trim() &&
    state.companion?.type?.trim() &&
    state.companion?.standardAttack?.trim() &&
    (state.companion?.experiences?.length ?? 0) === 2 &&
    state.companion?.experiences?.every(exp => exp.name.trim())
  );
  return {
    class: Boolean(
      state.classSelection?.className && state.classSelection?.subclassName
    ),
    companion: isBeastbound ? hasCompanionDetails : true,
    ancestry: isAncestryComplete(state.ancestry),
    community: isCommunityComplete(state.community),
    traits: hasValidTraitDistribution(state.traits),
    identity: true,
    experiences: hasValidExperiences(state),
    equipment: hasValidEquipment(state),
    domains: hasValidLoadout(state),
  };
}

export function isRequiredOnboardingComplete(
  state: CharacterSheetState
): boolean {
  const completion = getOnboardingCompletion(state);
  return getRequiredOnboardingStepIds(state).every(step => completion[step]);
}

function isOnboardingComplete(state: CharacterSheetState): boolean {
  const completion = getOnboardingCompletion(state);
  return getActiveOnboardingStepIds(state).every(step => completion[step]);
}

export function getFirstIncompleteStepId(
  state: CharacterSheetState
): OnboardingStepId | null {
  const completion = getOnboardingCompletion(state);
  return (
    getActiveOnboardingStepIds(state).find(step => !completion[step]) ?? null
  );
}

/** Sync wizard state into sheet mini-apps when setup is finished. */
export function applyOnboardingFinishDefaults(
  state: CharacterSheetState,
  handlers: CharacterSheetHandlers
): void {
  const className = state.classSelection?.className;
  const trimmedName = state.identity.name?.trim();
  const needsName =
    !trimmedName || trimmedName.toLowerCase() === 'new character';

  if (needsName && className) {
    handlers.setIdentity({
      ...state.identity,
      name: getDefaultCharacterName(className),
      ...seedIdentityFromClass(className, state.identity),
    });
  } else if (className) {
    const seeds = seedIdentityFromClass(className, state.identity);
    if (Object.keys(seeds).length > 0) {
      handlers.setIdentity({ ...state.identity, ...seeds });
    }
  }

  const loadout = state.loadout;
  const cardCount =
    (loadout?.activeCards?.length ?? 0) + (loadout?.vaultCards?.length ?? 0);
  if (loadout && cardCount >= 2 && !loadout.creationComplete) {
    handlers.setLoadout({ ...loadout, creationComplete: true });
  }

  if (isBeastboundRanger(state) && state.companion?.name?.trim()) {
    handlers.setCompanionEnabled(true);
  }
}
