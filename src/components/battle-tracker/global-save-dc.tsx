import { Minus, Plus, Target } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { ToolsSegment, toolsSegmentLabelClass } from './gm-tools-segment';

const MIN_DC = 5;
const MAX_DC = 30;

interface GlobalSaveDCProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}

function clampDC(v: number): number {
  return Math.min(MAX_DC, Math.max(MIN_DC, v));
}

export default function GlobalSaveDC({
  value,
  onChange,
  className,
}: GlobalSaveDCProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.select();
    }
  }, [isEditing]);

  function commitEdit() {
    const parsed = parseInt(draft, 10);
    if (!Number.isNaN(parsed)) {
      onChange(clampDC(parsed));
    }
    setIsEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      commitEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setDraft(String(value));
    }
  }

  return (
    <ToolsSegment className={className}>
      {/* Icon + Label */}
      <Target className="size-4 text-amber-500" />
      <span className={toolsSegmentLabelClass}>DC</span>

      {/* Controls */}
      <div className="flex items-center gap-0.5">
        <Button
          size="icon"
          variant="ghost"
          className="size-5 hover:bg-amber-500/15 hover:text-amber-500"
          onClick={() => onChange(clampDC(value - 1))}
          disabled={value <= MIN_DC}
          aria-label="Decrease DC"
        >
          <Minus className="size-3" />
        </Button>

        {isEditing ? (
          <Input
            ref={inputRef}
            type="number"
            min={MIN_DC}
            max={MAX_DC}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleKeyDown}
            className="h-6 w-10 border-amber-400/50 bg-amber-500/10 text-center text-sm font-bold tabular-nums focus-visible:ring-amber-500"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraft(String(value));
              setIsEditing(true);
            }}
            className="flex h-6 min-w-8 cursor-pointer items-center justify-center rounded-md text-sm font-bold text-amber-600 tabular-nums transition-colors hover:bg-amber-500/15 dark:text-amber-400"
            aria-label={`DC ${value}, click to edit`}
          >
            {value}
          </button>
        )}

        <Button
          size="icon"
          variant="ghost"
          className="size-5 hover:bg-amber-500/15 hover:text-amber-500"
          onClick={() => onChange(clampDC(value + 1))}
          disabled={value >= MAX_DC}
          aria-label="Increase DC"
        >
          <Plus className="size-3" />
        </Button>
      </div>
    </ToolsSegment>
  );
}
