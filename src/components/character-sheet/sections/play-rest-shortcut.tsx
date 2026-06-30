import type { TabProps } from '@/components/character-sheet/types';
import type { RestResult } from '@/components/rest';
import { RestTypeInlinePanel } from '@/components/rest/rest-studio';

interface PlayRestShortcutProps {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  onRest: (result: RestResult) => void;
}

/** Inline short + long rest panels for narrow play surfaces. */
export function PlayRestShortcut({
  state,
  handlers,
  onRest,
}: PlayRestShortcutProps) {
  const recoveryProps = { state, handlers, onRest, surface: 'flow' as const };

  return (
    <div className="play-rest-inline">
      <RestTypeInlinePanel restType="short" {...recoveryProps} />
      <RestTypeInlinePanel restType="long" {...recoveryProps} />
    </div>
  );
}
