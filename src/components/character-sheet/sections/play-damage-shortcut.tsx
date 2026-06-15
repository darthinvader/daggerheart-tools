import { Swords } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DamageCalculator } from '@/components/damage-calculator/damage-calculator';
import type {
  ArmorState,
  DamageResult,
  HealthState,
} from '@/components/damage-calculator/types';
import { createDamageHandler } from '@/components/demo/demo-handlers';
import type { TabProps } from '@/components/demo/demo-types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface PlayDamageShortcutProps extends TabProps {
  className?: string;
}

/** One-tap damage calculator for at-table combat. */
export function PlayDamageShortcut({
  state,
  handlers,
  className,
}: PlayDamageShortcutProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleDamage = useMemo(
    () =>
      createDamageHandler({
        resources: state.resources,
        deathState: state.deathState,
        setResources: handlers.setResources,
        setDeathState: handlers.setDeathState,
      }),
    [state.resources, state.deathState, handlers]
  );

  const armorState: ArmorState = {
    current: state.resources.armorScore.current,
    max: state.resources.armorScore.max,
  };

  const healthState: HealthState = {
    current: state.resources.hp.current,
    max: state.resources.hp.max,
    thresholds: {
      major: state.thresholds.values.major,
      severe: state.thresholds.values.severe,
      critical: state.thresholds.values.critical,
    },
    enableCritical: state.thresholds.enableCritical,
  };

  const handleApply = (result: DamageResult) => {
    handleDamage(result);
    setIsOpen(false);
  };

  return (
    <>
      <Button
        variant="destructive"
        size="sm"
        className={cn('w-full', className)}
        onClick={() => setIsOpen(true)}
      >
        <Swords className="mr-1.5 size-3.5" />
        Take Damage
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="w-[95vw] max-w-lg sm:max-w-lg"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Swords className="size-5" />
              Damage Calculator
            </DialogTitle>
          </DialogHeader>
          <DamageCalculator
            armor={armorState}
            health={healthState}
            onApplyDamage={handleApply}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
