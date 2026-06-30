import { Sparkles } from 'lucide-react';
import { AncestryDisplay } from '@/components/ancestry-selector';
import type { TabProps } from '@/components/character-sheet/types';
import { ClassDisplay } from '@/components/class-selector';
import { CommunityDisplay } from '@/components/community-selector';

/** Combat: toggle-only heritage features — no score edits or pickers. */
export function PlayHeritageFeaturesPanel({ state, handlers }: TabProps) {
  if (!state.classSelection && !state.ancestry && !state.community) {
    return null;
  }

  return (
    <div className="play-heritage-features space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="text-muted-foreground size-4" />
        <span className="text-sm font-semibold">Heritage features</span>
      </div>
      <div className="space-y-4">
        {state.classSelection ? (
          <ClassDisplay
            selection={state.classSelection}
            onChange={handlers.setClassSelection}
            unlockedSubclassFeatures={state.unlockedSubclassFeatures}
            featuresOnly
            playMode
            toggleOnly
            hideHeader
          />
        ) : null}
        {state.ancestry ? (
          <AncestryDisplay
            selection={state.ancestry}
            onChange={handlers.setAncestry}
            featuresOnly
            playMode
            toggleOnly
          />
        ) : null}
        {state.community ? (
          <CommunityDisplay
            selection={state.community}
            onChange={handlers.setCommunity}
            featuresOnly
            playMode
            toggleOnly
          />
        ) : null}
      </div>
    </div>
  );
}
