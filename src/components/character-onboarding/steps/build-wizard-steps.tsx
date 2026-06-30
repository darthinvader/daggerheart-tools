import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import {
  type ClassDraft,
  type ClassSelection,
} from '@/lib/schemas/class-selection';

import { AncestryStep } from './ancestry-step';
import { ClassStep } from './class-step';
import { CommunityStep } from './community-step';
import { CompanionStep } from './companion-step';
import { DomainsStep } from './domains-step';
import { EquipmentStep } from './equipment-step';
import { ExperiencesStep } from './experiences-step';
import { IdentityStep } from './identity-step';
import { TraitsStep } from './traits-step';
import { STEP_ICONS, type WizardStep } from './types';

export function buildWizardSteps({
  classDraft,
  handlers,
  isBeastbound,
  state,
  classCompleteRef,
  setClassCanProceed,
  identityFormRef,
  campaignId,
}: {
  classDraft: ClassDraft;
  handlers: CharacterSheetHandlers;
  isBeastbound: boolean;
  state: CharacterSheetState;
  classCompleteRef: MutableRefObject<{
    complete: () => ClassSelection | null;
  } | null>;
  setClassCanProceed: Dispatch<SetStateAction<boolean>>;
  identityFormRef: MutableRefObject<{ submit: () => void } | null>;
  campaignId?: string;
}): WizardStep[] {
  const baseSteps: WizardStep[] = [
    {
      id: 'class',
      title: 'Class & Subclass',
      description:
        'Your class sets domains, starting gear options, and subclass features.',
      icon: STEP_ICONS.class,
      category: 'identity',
      content: (
        <ClassStep
          classDraft={classDraft}
          handlers={handlers}
          state={state}
          classCompleteRef={classCompleteRef}
          setClassCanProceed={setClassCanProceed}
        />
      ),
    },
    {
      id: 'companion',
      title: 'Animal Companion',
      description:
        'Set up your Beastbound companion so the companion section is ready to play.',
      icon: STEP_ICONS.companion,
      category: 'identity',
      content: <CompanionStep state={state} handlers={handlers} />,
    },
    {
      id: 'ancestry',
      title: 'Ancestry',
      description:
        'Heritage shapes your features and appears on your character sheet header.',
      icon: STEP_ICONS.ancestry,
      category: 'identity',
      content: (
        <AncestryStep
          state={state}
          handlers={handlers}
          campaignId={campaignId}
        />
      ),
    },
    {
      id: 'community',
      title: 'Community',
      description:
        'Your upbringing community is shown alongside ancestry on the sheet.',
      icon: STEP_ICONS.community,
      category: 'identity',
      content: (
        <CommunityStep
          state={state}
          handlers={handlers}
          campaignId={campaignId}
        />
      ),
    },
    {
      id: 'traits',
      title: 'Traits',
      description:
        'Assign creation modifiers now — they feed the Stats and Combat sections.',
      icon: STEP_ICONS.traits,
      category: 'combat',
      content: <TraitsStep state={state} handlers={handlers} />,
    },
    {
      id: 'identity',
      title: 'Name & Background',
      description:
        'Optional story details — name, appearance, class background, and connections.',
      icon: STEP_ICONS.identity,
      category: 'identity',
      content: (
        <IdentityStep
          state={state}
          handlers={handlers}
          identityFormRef={identityFormRef}
          classSelectionName={state.classSelection?.className}
        />
      ),
    },
    {
      id: 'experiences',
      title: 'Experiences',
      description:
        'Two +2 experiences at creation — they show up in Stats and on your quick sheet.',
      icon: STEP_ICONS.experiences,
      category: 'combat',
      content: <ExperiencesStep state={state} handlers={handlers} />,
    },
    {
      id: 'equipment',
      title: 'Starting Gear',
      description:
        'Weapons and armor selected here populate the Gear and Combat sections.',
      icon: STEP_ICONS.equipment,
      category: 'combat',
      content: <EquipmentStep state={state} handlers={handlers} />,
    },
    {
      id: 'domains',
      title: 'Domain Cards',
      description:
        'Pick two level 1 cards for your loadout or vault — they appear in Combat.',
      icon: STEP_ICONS.domains,
      category: 'magic',
      content: (
        <DomainsStep
          state={state}
          handlers={handlers}
          campaignId={campaignId}
        />
      ),
    },
  ];

  return isBeastbound
    ? baseSteps
    : baseSteps.filter(step => step.id !== 'companion');
}
