import { lazy, Suspense } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import type { LevelUpResult } from '@/components/level-up/level-up-modal';
import { Skeleton } from '@/components/ui/skeleton';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';

import { SheetSectionFrame } from './sheet-flow-layout';

const QuickViewTab = lazy(() =>
  import('@/components/quick-view/quick-view-tab').then(m => ({
    default: m.QuickViewTab,
  }))
);
const CombatSection = lazy(() =>
  import('./sections/combat-section').then(m => ({ default: m.CombatSection }))
);
const RestFullSection = lazy(() =>
  import('./sections/rest-full-section').then(m => ({
    default: m.RestFullSection,
  }))
);
const EquipmentSection = lazy(() =>
  import('./sections/equipment-section').then(m => ({
    default: m.EquipmentSection,
  }))
);
const BuildStatsSection = lazy(() =>
  import('./sections/build-stats-section').then(m => ({
    default: m.BuildStatsSection,
  }))
);
const IdentitySection = lazy(() =>
  import('./sections/identity-section').then(m => ({
    default: m.IdentitySection,
  }))
);
const FeaturesSection = lazy(() =>
  import('./sections/features-section').then(m => ({
    default: m.FeaturesSection,
  }))
);
const DomainSection = lazy(() =>
  import('./sections/domain-section').then(m => ({
    default: m.DomainSection,
  }))
);
const LevelSection = lazy(() =>
  import('./sections/level-section').then(m => ({
    default: m.LevelSection,
  }))
);
const CompanionSheetSection = lazy(() =>
  import('./sections/companion-section').then(m => ({
    default: m.CompanionSheetSection,
  }))
);
const BeastformSheetSection = lazy(() =>
  import('./sections/beastform-section').then(m => ({
    default: m.BeastformSheetSection,
  }))
);
const ActionsSection = lazy(() =>
  import('./sections/actions-section').then(m => ({
    default: m.ActionsSection,
  }))
);
const NotesSection = lazy(() =>
  import('./sections/notes-section').then(m => ({
    default: m.NotesSection,
  }))
);

export interface LevelUpSectionContext {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (result: LevelUpResult) => void;
  currentTraits: { name: string; marked: boolean }[];
  currentExperiences: { id: string; name: string; value: number }[];
  ownedCardNames: string[];
}

export interface CharacterSectionRendererProps extends TabProps {
  section: CharacterSectionId;
  levelUp?: LevelUpSectionContext;
}

function SectionSkeleton() {
  return (
    <div className="sheet-flow-frame space-y-4">
      <Skeleton className="h-14 w-full max-w-md rounded-lg" />
      <Skeleton className="h-8 w-full rounded-lg" />
      <Skeleton className="h-[28rem] w-full rounded-none border-b" />
    </div>
  );
}

export function CharacterSectionRenderer({
  section,
  ...props
}: CharacterSectionRendererProps) {
  const content = (() => {
    switch (section) {
      case 'quick':
        return <QuickViewTab {...props} />;
      case 'combat':
        return <CombatSection {...props} />;
      case 'rest':
        return <RestFullSection {...props} />;
      case 'equipment':
        return <EquipmentSection {...props} />;
      case 'build-stats':
        return <BuildStatsSection {...props} />;
      case 'identity':
        return <IdentitySection {...props} />;
      case 'features':
        return <FeaturesSection {...props} />;
      case 'domain':
        return <DomainSection {...props} />;
      case 'level':
        return <LevelSection {...props} />;
      case 'companion':
        return <CompanionSheetSection {...props} />;
      case 'beastform':
        return <BeastformSheetSection {...props} />;
      case 'actions':
        return <ActionsSection {...props} />;
      case 'notes':
        return <NotesSection {...props} />;
      default:
        return <CombatSection {...props} />;
    }
  })();

  if (section === 'quick') {
    return <Suspense fallback={<SectionSkeleton />}>{content}</Suspense>;
  }

  return (
    <Suspense fallback={<SectionSkeleton />}>
      <SheetSectionFrame sectionId={section} state={props.state}>
        {content}
      </SheetSectionFrame>
    </Suspense>
  );
}
