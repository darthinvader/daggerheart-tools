import type { MoonPhaseInfo } from '../use-calendar-state';
import { MoonPhaseIcon } from './moon-phase-icon';

export function MoonPhasesSection({
  moonPhases,
}: {
  moonPhases: readonly MoonPhaseInfo[];
}) {
  if (moonPhases.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {moonPhases.map(mp => (
        <span
          key={mp.name}
          className="text-muted-foreground flex items-center gap-1 text-xs"
        >
          <MoonPhaseIcon
            phase={mp.phase}
            moonName={mp.name}
            phaseName={mp.phaseName}
            illumination={mp.illumination}
            size={14}
          />
          {mp.phaseName}
        </span>
      ))}
    </div>
  );
}
