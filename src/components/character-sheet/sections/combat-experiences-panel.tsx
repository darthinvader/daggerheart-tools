import { BookOpen } from 'lucide-react';

import type { ExperiencesState } from '@/components/experiences';
import { cn } from '@/lib/utils';

import { useCombatPanelSortedItems } from './combat-item-order-context';
import {
  CombatAxis,
  CombatEmpty,
  CombatFlowList,
  CombatFlowRow,
  CombatPanel,
} from './combat-panel-ui';

interface CombatExperiencesPanelProps {
  experiences: ExperiencesState;
  className?: string;
}

/** Experience bonuses as compact flow rows (same chrome as features/gear). */
export function CombatExperiencesPanel({
  experiences,
  className,
}: CombatExperiencesPanelProps) {
  const items = experiences?.items ?? [];
  const { sortedItems, getReorderProps } = useCombatPanelSortedItems(
    items,
    exp => exp.id
  );

  if (sortedItems.length === 0) {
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
      <CombatFlowList variant="grid" itemCount={sortedItems.length}>
        {sortedItems.map((exp, index) => (
          <CombatFlowRow
            key={exp.id}
            itemKey={exp.id}
            name={exp.name}
            badge={`+${exp.value}`}
            badgeAsPill
            description="1 Hope per use when applied to a roll"
            tone="experience"
            active
            {...getReorderProps(exp.id, index)}
          />
        ))}
      </CombatFlowList>
    </CombatPanel>
  );
}
