import type { Countdown } from '@/components/countdown-tracker/types';
import {
  RestStudioMeasure,
  type RestStudioSurface,
  useRestStudioLayout,
} from '@/components/rest/rest-studio-context';
import type { RestDicePreferences } from '@/lib/character-sheet/rest-dice-prefs';
import { cn } from '@/lib/utils';

import { DowntimeProjectHub } from './downtime-studio-parts';
import type { DowntimeActivity } from './types';
import { useDowntimeStudioState } from './use-downtime-studio-state';

export interface DowntimePanelProps {
  activities: DowntimeActivity[];
  onChange: (activities: DowntimeActivity[]) => void;
  countdowns: Countdown[];
  onCountdownsChange: (countdowns: Countdown[]) => void;
  surface?: RestStudioSurface;
  dicePrefs?: Partial<RestDicePreferences> | null;
  onHopeChange?: (delta: number) => void;
  onStressClear?: () => void;
}

function DowntimeStudioBody(props: DowntimePanelProps) {
  const layout = useRestStudioLayout();
  const studio = useDowntimeStudioState(
    props.activities,
    props.onChange,
    props.countdowns,
    props.onCountdownsChange
  );
  const compact =
    props.surface === 'flow' || layout === 'sliver' || layout === 'compact';

  return (
    <div
      className={cn(
        'rest-studio',
        'rest-studio-downtime',
        compact ? 'rest-studio-compact' : 'rest-studio-standard',
        props.surface === 'flow' && 'rest-studio-compact-flow'
      )}
    >
      <DowntimeProjectHub
        studio={studio}
        countdowns={props.countdowns}
        onCountdownsChange={props.onCountdownsChange}
        compact={compact}
        dicePrefs={props.dicePrefs}
        onHopeChange={props.onHopeChange}
        onStressClear={props.onStressClear}
      />
    </div>
  );
}

export function DowntimePanel(props: DowntimePanelProps) {
  return (
    <RestStudioMeasure surface={props.surface ?? 'grid'}>
      <DowntimeStudioBody {...props} />
    </RestStudioMeasure>
  );
}
