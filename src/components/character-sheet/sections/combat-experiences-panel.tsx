import { BookOpen } from 'lucide-react';

import type { ExperiencesState } from '@/components/experiences';
import { cn } from '@/lib/utils';

import {
  CombatAxis,
  CombatChip,
  CombatEmpty,
  CombatPanel,
  CombatTrack,
} from './combat-panel-ui';

interface CombatExperiencesPanelProps {
  experiences: ExperiencesState;
  className?: string;
}

/** Experience bonuses as chips in a combat track. */
export function CombatExperiencesPanel({
  experiences,
  className,
}: CombatExperiencesPanelProps) {
  const items = experiences?.items ?? [];

  if (items.length === 0) {
    return (
      <CombatPanel className={cn('combat-experiences-panel', className)}>
        <CombatEmpty
          icon={BookOpen}
          title="No experiences"
          hint="Add them in Stats — bonuses show here at the table."
        />
      </CombatPanel>
    );
  }

  return (
    <CombatPanel className={cn('combat-experiences-panel', className)}>
      <CombatAxis from="Use Experience" to="+bonus (1 Hope each)" />
      <CombatTrack>
        {items.map(exp => (
          <CombatChip
            key={exp.id}
            itemKey={exp.id}
            value={`+${exp.value}`}
            label={exp.name}
            tone="experience"
            active
          />
        ))}
      </CombatTrack>
    </CombatPanel>
  );
}
