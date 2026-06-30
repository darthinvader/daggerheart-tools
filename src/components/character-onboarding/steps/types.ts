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
import type { ReactNode } from 'react';

import type { OnboardingStepId } from '../onboarding-utils';

export interface WizardStep {
  id: OnboardingStepId;
  title: string;
  description: string;
  icon: LucideIcon;
  category: 'identity' | 'combat' | 'magic';
  content: ReactNode;
}

export const STEP_ICONS: Record<OnboardingStepId, LucideIcon> = {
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

export const STEP_HINTS: Record<OnboardingStepId, string> = {
  class: 'Pick a class and subclass — both are required.',
  companion:
    'Name your companion, choose their type, two experiences, and a standard attack.',
  ancestry:
    'Choose a standard ancestry, build a mixed heritage, or add homebrew.',
  community: 'Pick the community that shaped how your hero grew up.',
  traits: 'Assign +2, +1, +1, +0, +0, and −1 across your six traits.',
  identity:
    'Optional — add a name and story now, or skip and fill this in later.',
  experiences: 'Add exactly two experiences. Each starts at +2.',
  equipment:
    'Equip tier 1 weapons and armor. One-handed primaries also need a secondary weapon.',
  domains: 'Add at least two level 1 domain cards to your loadout or vault.',
};
