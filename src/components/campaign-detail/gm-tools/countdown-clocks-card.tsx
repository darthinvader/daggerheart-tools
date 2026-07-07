import { Clock } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { generateId } from '@/lib/utils';

import { GmToolCard } from './gm-tool-card';
import type { CountdownClock } from './types';

export function CountdownClocksCard() {
  const [clocks, setClocks] = useState<CountdownClock[]>([]);
  const [newLabel, setNewLabel] = useState('');
  const [newSegments, setNewSegments] = useState(4);

  const addClock = () => {
    if (!newLabel.trim()) return;
    setClocks(prev => [
      ...prev,
      {
        id: generateId(),
        label: newLabel.trim(),
        segments: newSegments,
        filled: 0,
      },
    ]);
    setNewLabel('');
  };

  const fillSegment = (id: string) => {
    setClocks(prev =>
      prev.map(c =>
        c.id === id && c.filled < c.segments
          ? { ...c, filled: c.filled + 1 }
          : c
      )
    );
  };

  const unfillSegment = (id: string) => {
    setClocks(prev =>
      prev.map(c =>
        c.id === id && c.filled > 0 ? { ...c, filled: c.filled - 1 } : c
      )
    );
  };

  const removeClock = (id: string) => {
    setClocks(prev => prev.filter(c => c.id !== id));
  };

  return (
    <GmToolCard
      id="countdown-clocks"
      title="Countdown Clocks"
      hint="Track progress toward events and threats"
      icon={Clock}
      iconClassName="text-orange-500"
    >
      <div className="space-y-3">
        {clocks.map(clock => (
          <div key={clock.id} className="bg-muted/50 rounded-lg p-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold">{clock.label}</span>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={() => unfillSegment(clock.id)}
                >
                  −
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={() => fillSegment(clock.id)}
                >
                  +
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-red-500"
                  onClick={() => removeClock(clock.id)}
                >
                  ×
                </Button>
              </div>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: clock.segments }, (_, i) => (
                <div
                  key={i}
                  className={`h-4 flex-1 rounded-sm border ${
                    i < clock.filled
                      ? clock.filled === clock.segments
                        ? 'border-red-600 bg-red-500'
                        : 'border-orange-500 bg-orange-400'
                      : 'border-border bg-muted'
                  }`}
                />
              ))}
            </div>
            {clock.filled === clock.segments && (
              <p className="mt-1 animate-pulse text-[11px] font-medium text-red-500">
                ⚠ Clock Complete!
              </p>
            )}
          </div>
        ))}
        {clocks.length === 0 && (
          <p className="text-muted-foreground py-2 text-center text-xs">
            No active clocks
          </p>
        )}
        <div className="flex gap-2">
          <Input
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            placeholder="Clock label..."
            className="h-8 text-xs"
            onKeyDown={e => e.key === 'Enter' && addClock()}
          />
          <select
            value={newSegments}
            onChange={e => setNewSegments(Number(e.target.value))}
            className="bg-background border-input h-8 rounded border px-2 text-xs"
          >
            {[3, 4, 5, 6, 8, 10, 12].map(n => (
              <option key={n} value={n}>
                {n} seg
              </option>
            ))}
          </select>
          <Button size="sm" className="h-8" onClick={addClock}>
            Add
          </Button>
        </div>
      </div>
    </GmToolCard>
  );
}
