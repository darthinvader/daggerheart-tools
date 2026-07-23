import { Dices, Timer } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  resolveDualityRoll,
  rollDice,
  rollDuality,
} from '@/lib/mechanics/dice-engine';
import { cn } from '@/lib/utils';

function formatElapsed(ms: number) {
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function GmPlayStrip() {
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [rollResult, setRollResult] = useState<{
    label: string;
    total: number;
    detail: string;
    tone: string;
  } | null>(null);

  useEffect(() => {
    if (!isRunning || !startTime) return;
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, startTime]);

  const toggleTimer = () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (!startTime) {
      setStartTime(Date.now());
    } else {
      setStartTime(Date.now() - elapsed);
    }
    setIsRunning(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setStartTime(null);
    setElapsed(0);
  };

  const dualityRoll = useCallback(() => {
    const raw = rollDuality();
    const resolved = resolveDualityRoll(raw, 15);
    const label =
      resolved.outcome === 'critical_success'
        ? 'Crit'
        : resolved.outcome === 'success_with_hope'
          ? 'Hope'
          : resolved.outcome === 'success_with_fear'
            ? 'Fear'
            : 'Fail';
    const tone =
      resolved.outcome === 'critical_success'
        ? 'text-amber-500'
        : resolved.outcome === 'success_with_hope'
          ? 'text-blue-500'
          : resolved.outcome === 'success_with_fear'
            ? 'text-violet-500'
            : 'text-rose-500';
    setRollResult({
      label,
      total: raw.total,
      detail: `H${raw.hopeDie}·F${raw.fearDie}`,
      tone,
    });
  }, []);

  const rollDie = (sides: number) => {
    const diceResult = rollDice(sides);
    setRollResult({
      label: `d${sides}`,
      total: diceResult.total,
      detail: '',
      tone: 'text-foreground',
    });
  };

  return (
    <section
      className="gm-play-strip bg-muted/20 mb-3 flex flex-col gap-2 rounded-md px-2.5 py-2 sm:flex-row sm:items-center sm:gap-3"
      aria-label="Live session tools"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Timer className="size-3.5 shrink-0 text-violet-500" aria-hidden />
        <p className="font-mono text-base font-semibold tracking-wide tabular-nums">
          {formatElapsed(elapsed)}
        </p>
        <Button
          size="sm"
          variant={isRunning ? 'secondary' : 'default'}
          className="h-7 px-2 text-[11px]"
          onClick={toggleTimer}
        >
          {isRunning ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-1.5 text-[11px]"
          onClick={resetTimer}
          disabled={elapsed === 0}
        >
          Reset
        </Button>
      </div>

      <div className="bg-border/40 hidden h-6 w-px sm:block" aria-hidden />

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
        <Dices className="size-3.5 shrink-0 text-indigo-500" aria-hidden />
        <Button
          size="sm"
          className="h-7 px-2 text-[11px]"
          onClick={dualityRoll}
        >
          Duality
        </Button>
        {[4, 6, 8, 10, 12, 20].map(d => (
          <Button
            key={d}
            size="sm"
            variant="ghost"
            className="h-7 min-w-8 px-1.5 text-[11px] tabular-nums"
            onClick={() => rollDie(d)}
          >
            d{d}
          </Button>
        ))}
        {rollResult ? (
          <span
            className={cn(
              'bg-muted/40 ml-auto inline-flex items-baseline gap-1 rounded px-1.5 py-0.5 text-[11px]',
              rollResult.tone
            )}
          >
            <span className="text-sm font-bold tabular-nums">
              {rollResult.total}
            </span>
            <span>{rollResult.label}</span>
            {rollResult.detail ? (
              <span className="text-muted-foreground">{rollResult.detail}</span>
            ) : null}
          </span>
        ) : null}
      </div>
    </section>
  );
}
