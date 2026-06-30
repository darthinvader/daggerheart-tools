import { Dices } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  resolveDualityRoll,
  rollDice,
  rollDuality,
} from '@/lib/mechanics/dice-engine';

export function DiceRollerCard() {
  const [result, setResult] = useState<{
    type: string;
    detail: string;
    total: number;
  } | null>(null);

  const roll = useCallback((sides: number) => {
    const diceResult = rollDice(sides);
    setResult({
      type: `d${sides}`,
      detail: `${diceResult.total}`,
      total: diceResult.total,
    });
  }, []);

  const dualityRoll = useCallback(() => {
    const raw = rollDuality();
    const resolved = resolveDualityRoll(raw, 15);
    const outcomeLabel =
      resolved.outcome === 'critical_success'
        ? 'Critical Success!'
        : resolved.outcome === 'success_with_hope'
          ? 'with Hope'
          : resolved.outcome === 'success_with_fear'
            ? 'with Fear'
            : 'Failure with Fear';
    setResult({
      type: `Duality Roll — ${outcomeLabel}`,
      detail: `Hope: ${raw.hopeDie} | Fear: ${raw.fearDie}`,
      total: raw.total,
    });
  }, []);

  const critColor = result?.type.includes('Critical Success')
    ? 'text-yellow-500'
    : result?.type.includes('Critical Failure')
      ? 'text-red-500'
      : result?.type.includes('Hope')
        ? 'text-blue-500'
        : result?.type.includes('Fear')
          ? 'text-purple-500'
          : 'text-foreground';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Dices className="h-4 w-4 text-indigo-500" />
          Dice Roller
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {result && (
          <div className="bg-muted rounded-lg p-3 text-center">
            <p className={`text-2xl font-bold ${critColor}`}>{result.total}</p>
            <p className="text-xs font-medium">{result.type}</p>
            <p className="text-muted-foreground text-xs">{result.detail}</p>
          </div>
        )}
        <Button className="w-full" onClick={dualityRoll}>
          🎲 Duality Roll (2d12)
        </Button>
        <div className="flex flex-wrap gap-1.5">
          {[4, 6, 8, 10, 12, 20].map(d => (
            <Button
              key={d}
              size="sm"
              variant="outline"
              onClick={() => roll(d)}
              className="flex-1 text-xs"
            >
              d{d}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
