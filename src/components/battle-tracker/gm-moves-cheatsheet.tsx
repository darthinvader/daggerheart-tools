/**
 * GM moves cheat-sheet — popover segment for the table-controls bar.
 *
 * Lists the SRD GM moves grouped soft → hard plus the countdown rules
 * (standard / dynamic advancement table / loops) from Chapter 3.
 */
import { ScrollText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { GM_MOVES, type GMMove } from '@/lib/data/gm-moves';
import { cn } from '@/lib/utils';

import { toolsSegmentLabelClass } from './gm-tools-segment';

const CATEGORY_META: Record<
  GMMove['category'],
  { label: string; hint: string; dot: string }
> = {
  soft: {
    label: 'Soft moves',
    hint: 'Warnings, information — players can react',
    dot: 'bg-emerald-500',
  },
  medium: {
    label: 'Medium moves',
    hint: 'Consequences with a chance to respond',
    dot: 'bg-amber-500',
  },
  hard: {
    label: 'Hard moves',
    hint: 'Immediate, scene-changing consequences',
    dot: 'bg-red-500',
  },
};

const CATEGORIES: GMMove['category'][] = ['soft', 'medium', 'hard'];

/** SRD Dynamic Countdown Advancement: [roll result, progress, consequence] */
const DYNAMIC_ADVANCEMENT: [string, string, string][] = [
  ['Failure with Fear', '—', '−3'],
  ['Failure with Hope', '—', '−2'],
  ['Success with Fear', '−1', '−1'],
  ['Success with Hope', '−2', '—'],
  ['Critical Success', '−3', '—'],
];

function MoveGroup({ category }: { category: GMMove['category'] }) {
  const meta = CATEGORY_META[category];
  const moves = GM_MOVES.filter(m => m.category === category);
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className={cn('size-2 shrink-0 rounded-full', meta.dot)} />
        <p className="text-xs font-semibold tracking-wide uppercase">
          {meta.label}
        </p>
        <p className="text-muted-foreground text-[10px]">{meta.hint}</p>
      </div>
      <ul className="mt-1 space-y-1">
        {moves.map(move => (
          <li key={move.id} className="rounded-md px-1.5 py-1 text-xs">
            <span className="font-medium">{move.name}</span>
            <span className="text-muted-foreground">
              {' '}
              — {move.description.split('.')[0]}.
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CountdownRules() {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide uppercase">
        Countdowns (SRD)
      </p>
      <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-0.5 text-[11px]">
        <li>
          <strong className="text-foreground">Standard</strong> — ticks on every
          PC action roll; triggers at 0.
        </li>
        <li>
          <strong className="text-foreground">Loop</strong> — resets to its
          start value after the effect is applied.
        </li>
        <li>
          <strong className="text-foreground">Dynamic</strong> — advancement
          depends on the roll result:
        </li>
      </ul>
      <table className="mt-1 w-full text-[11px]">
        <thead>
          <tr className="text-muted-foreground text-left">
            <th className="py-0.5 pr-2 font-medium">Roll</th>
            <th className="py-0.5 pr-2 font-medium">Progress</th>
            <th className="py-0.5 font-medium">Consequence</th>
          </tr>
        </thead>
        <tbody>
          {DYNAMIC_ADVANCEMENT.map(([roll, progress, consequence]) => (
            <tr key={roll} className="border-t">
              <td className="py-0.5 pr-2">{roll}</td>
              <td className="py-0.5 pr-2 tabular-nums">{progress}</td>
              <td className="py-0.5 tabular-nums">{consequence}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-muted-foreground mt-1 text-[10px]">
        Short (2–4) = quick triggers; long (5+) = scene-spanning threats. Keep
        at most one adversary countdown per encounter.
      </p>
    </div>
  );
}

export function GmMovesCheatsheet() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="bg-muted/40 hover:bg-muted h-9 gap-1.5 rounded-lg border px-2"
        >
          <ScrollText className="size-4 text-violet-500" />
          <span className={toolsSegmentLabelClass}>Moves</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[26rem] p-0" align="start">
        <div className="border-b px-4 py-3">
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <ScrollText className="size-4 text-violet-500" />
            GM Moves Cheat-Sheet
          </h4>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Make a move when players roll with Fear, fail, or give you a golden
            opportunity.
          </p>
        </div>
        {/* Plain overflow div — Radix ScrollArea ignores max-h and lets the
            full move list overflow the viewport. */}
        <div className="max-h-[60vh] overflow-y-auto">
          <div className="space-y-4 px-4 py-3">
            {CATEGORIES.map(category => (
              <MoveGroup key={category} category={category} />
            ))}
            <div className="border-t pt-3">
              <CountdownRules />
            </div>
          </div>
        </div>
        <div className="text-muted-foreground border-t px-4 py-2 text-[10px]">
          Shortcuts: <Kbd>F</Kbd> +1 Fear · <Kbd>Shift+F</Kbd> −1 Fear ·{' '}
          <Kbd>T</Kbd> tick countdowns
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="bg-muted rounded border px-1 font-mono text-[9px]">
      {children}
    </kbd>
  );
}
