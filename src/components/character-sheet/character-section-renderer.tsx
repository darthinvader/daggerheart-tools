import { lazy, Suspense } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { Skeleton } from '@/components/ui/skeleton';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';

import { SheetSectionFrame } from './sheet-flow-layout';

const QuickViewTab = lazy(() =>
  import('@/components/quick-view/quick-view-tab').then(m => ({
    default: m.QuickViewTab,
  }))
);
const StatsSection = lazy(() =>
  import('./sections/stats-section').then(m => ({
    default: m.StatsSection,
  }))
);
const CharacterBuildSection = lazy(() =>
  import('./sections/character-build-section').then(m => ({
    default: m.CharacterBuildSection,
  }))
);
const GearSection = lazy(() =>
  import('./sections/gear-section').then(m => ({
    default: m.GearSection,
  }))
);
const SessionSection = lazy(() =>
  import('./sections/session-section').then(m => ({
    default: m.SessionSection,
  }))
);
const CombatSection = lazy(() =>
  import('./sections/combat-section').then(m => ({ default: m.CombatSection }))
);

export interface CharacterSectionRendererProps extends TabProps {
  section: CharacterSectionId;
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
      case 'stats':
        return <StatsSection {...props} />;
      case 'character':
        return <CharacterBuildSection {...props} />;
      case 'combat':
        return <CombatSection {...props} />;
      case 'gear':
        return <GearSection {...props} />;
      case 'session':
        return <SessionSection {...props} />;
      default:
        return <StatsSection {...props} />;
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
