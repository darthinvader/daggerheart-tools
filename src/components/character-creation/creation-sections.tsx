import {
  Backpack,
  BookOpen,
  Home,
  type LucideIcon,
  PawPrint,
  Scroll,
  Sparkles,
  Swords,
  User,
  Users,
} from 'lucide-react';
import type {
  Dispatch,
  MutableRefObject,
  ReactNode,
  SetStateAction,
} from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import {
  type ClassDraft,
  type ClassSelection,
} from '@/lib/schemas/class-selection';

import type { CreationCapabilities } from './creation-mode';
import type { CreationSectionId } from './creation-validation';
import { AncestrySection } from './sections/ancestry-section';
import { ClassSection } from './sections/class-section';
import { CommunitySection } from './sections/community-section';
import { CompanionSection } from './sections/companion-section';
import { DomainsSection } from './sections/domains-section';
import { EquipmentSection } from './sections/equipment-section';
import { ExperiencesSection } from './sections/experiences-section';
import { IdentitySection } from './sections/identity-section';
import { TraitsSection } from './sections/traits-section';

export interface CreationSection {
  id: CreationSectionId;
  title: string;
  description: string;
  icon: LucideIcon;
  category: 'identity' | 'combat' | 'domains';
  content: ReactNode;
}

const SECTION_ICONS: Record<CreationSectionId, LucideIcon> = {
  class: Swords,
  companion: PawPrint,
  ancestry: Users,
  community: Home,
  traits: Sparkles,
  identity: User,
  experiences: BookOpen,
  equipment: Backpack,
  domains: Scroll,
};

export const SECTION_HINTS: Record<CreationSectionId, string> = {
  class: 'Pick a class and subclass — both are required.',
  companion:
    'Name your companion, choose their type, two experiences, and a standard attack.',
  ancestry: 'Choose a standard ancestry or build a mixed heritage.',
  community: 'Pick the community that shaped how your hero grew up.',
  traits: 'Assign +2, +1, +1, +0, +0, and −1 across your six traits.',
  identity:
    'Optional — add a name and story now, or skip and fill this in later.',
  experiences: 'Add exactly two experiences. Each starts at +2.',
  equipment:
    'Equip tier 1 weapons and armor. One-handed primaries also need a secondary weapon.',
  domains:
    'Pick two level 1 domain cards — abilities, spells, or grimoires — one from each of your class domains.',
};

/** Hint overrides for advanced mode (homebrew/custom sources are visible). */
export const ADVANCED_SECTION_HINTS: Partial<
  Record<CreationSectionId, string>
> = {
  ancestry: 'Pick an ancestry — standard, mixed, homebrew, or custom.',
};

export function buildCreationSections({
  classDraft,
  handlers,
  isBeastbound,
  state,
  classCompleteRef,
  setClassCanProceed,
  identityFormRef,
  campaignId,
  capabilities,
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
  capabilities: CreationCapabilities;
}): CreationSection[] {
  const baseSections: CreationSection[] = [
    {
      id: 'class',
      title: 'Class & Subclass',
      description:
        'Your class sets domains, starting gear options, and subclass features.',
      icon: SECTION_ICONS.class,
      category: 'identity',
      content: (
        <ClassSection
          classDraft={classDraft}
          handlers={handlers}
          state={state}
          classCompleteRef={classCompleteRef}
          setClassCanProceed={setClassCanProceed}
          capabilities={capabilities}
        />
      ),
    },
    {
      id: 'companion',
      title: 'Animal Companion',
      description:
        'Set up your Beastbound companion so the companion section is ready to play.',
      icon: SECTION_ICONS.companion,
      category: 'identity',
      content: <CompanionSection state={state} handlers={handlers} />,
    },
    {
      id: 'ancestry',
      title: 'Ancestry',
      description:
        'Heritage shapes your features and appears on your character sheet header.',
      icon: SECTION_ICONS.ancestry,
      category: 'identity',
      content: (
        <AncestrySection
          state={state}
          handlers={handlers}
          campaignId={campaignId}
          capabilities={capabilities}
        />
      ),
    },
    {
      id: 'community',
      title: 'Community',
      description:
        'Your upbringing community is shown alongside ancestry on the sheet.',
      icon: SECTION_ICONS.community,
      category: 'identity',
      content: (
        <CommunitySection
          state={state}
          handlers={handlers}
          campaignId={campaignId}
          capabilities={capabilities}
        />
      ),
    },
    {
      id: 'identity',
      title: 'Name & Background',
      description:
        'Optional story details — name, appearance, class background, and connections.',
      icon: SECTION_ICONS.identity,
      category: 'identity',
      content: (
        <IdentitySection
          state={state}
          handlers={handlers}
          identityFormRef={identityFormRef}
          classSelectionName={state.classSelection?.className}
        />
      ),
    },
    {
      id: 'traits',
      title: 'Traits',
      description:
        'Assign creation modifiers now — they feed the Stats and Combat sections.',
      icon: SECTION_ICONS.traits,
      category: 'combat',
      content: <TraitsSection state={state} handlers={handlers} />,
    },
    {
      id: 'experiences',
      title: 'Experiences',
      description:
        'Two +2 experiences at creation — they show up in Stats and on your quick sheet.',
      icon: SECTION_ICONS.experiences,
      category: 'combat',
      content: <ExperiencesSection state={state} handlers={handlers} />,
    },
    {
      id: 'equipment',
      title: 'Starting Gear',
      description:
        'Weapons and armor selected here populate the Gear and Combat sections.',
      icon: SECTION_ICONS.equipment,
      category: 'combat',
      content: (
        <EquipmentSection
          state={state}
          handlers={handlers}
          capabilities={capabilities}
          campaignId={campaignId}
        />
      ),
    },
    {
      id: 'domains',
      title: 'Domain Cards',
      description:
        'Pick two level 1 cards for your loadout or vault — they appear in Combat.',
      icon: SECTION_ICONS.domains,
      category: 'domains',
      content: (
        <DomainsSection
          state={state}
          handlers={handlers}
          campaignId={campaignId}
          capabilities={capabilities}
        />
      ),
    },
  ];

  return isBeastbound
    ? baseSections
    : baseSections.filter(section => section.id !== 'companion');
}

export type { CreationSectionId };
