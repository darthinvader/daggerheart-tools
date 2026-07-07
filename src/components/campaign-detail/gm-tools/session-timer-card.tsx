import { Timer } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';

import { GmToolCard } from './gm-tool-card';

export function SessionTimerCard() {
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning || !startTime) return;
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, startTime]);

  const hours = Math.floor(elapsed / 3600000);
  const minutes = Math.floor((elapsed % 3600000) / 60000);
  const seconds = Math.floor((elapsed % 60000) / 1000);
  const display = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleToggle = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      if (!startTime) {
        setStartTime(Date.now());
      } else {
        setStartTime(Date.now() - elapsed);
      }
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setStartTime(null);
    setElapsed(0);
  };

  return (
    <GmToolCard
      id="session-timer"
      title="Session Timer"
      icon={Timer}
      iconClassName="text-green-500"
    >
      <div className="flex flex-col items-center gap-3">
        <p className="font-mono text-3xl font-bold tracking-wider">{display}</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={isRunning ? 'destructive' : 'default'}
            onClick={handleToggle}
          >
            {isRunning ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            disabled={elapsed === 0}
          >
            Reset
          </Button>
        </div>
      </div>
    </GmToolCard>
  );
}
