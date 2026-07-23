import { ChevronDown, RotateCcw, Skull, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

import type { AdversaryTracker, CharacterTracker, TrackerItem } from './types';

function GraveyardRow({
  name,
  subtitle,
  onRevive,
  onPermanentlyRemove,
  onSelect,
}: {
  name: string;
  subtitle: string;
  onRevive: () => void;
  onPermanentlyRemove: () => void;
  onSelect: () => void;
}) {
  return (
    <div className="battle-graveyard-row border-muted-foreground/25 bg-muted/15 flex items-center gap-1.5 rounded-md border border-dashed px-2 py-1.5">
      <button
        type="button"
        onClick={onSelect}
        className="min-w-0 flex-1 text-left"
      >
        <p className="truncate text-[11px] font-medium">{name}</p>
        <p className="text-muted-foreground truncate text-[10px]">{subtitle}</p>
      </button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-6 shrink-0 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600"
        onClick={onRevive}
        aria-label={`Revive ${name}`}
        title="Revive"
      >
        <RotateCcw className="size-3" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="hover:bg-destructive/10 hover:text-destructive size-6 shrink-0"
        onClick={onPermanentlyRemove}
        aria-label={`Remove ${name} permanently`}
        title="Remove permanently"
      >
        <Trash2 className="size-3" />
      </Button>
    </div>
  );
}

export function BattleGraveyardSection({
  title,
  tone,
  characters = [],
  adversaries = [],
  onSelect,
  onRevive,
  onPermanentlyRemove,
}: {
  title: string;
  tone: 'blue' | 'rose';
  characters?: CharacterTracker[];
  adversaries?: AdversaryTracker[];
  onSelect: (item: TrackerItem) => void;
  onRevive: (item: TrackerItem) => void;
  onPermanentlyRemove: (item: TrackerItem) => void;
}) {
  const count = characters.length + adversaries.length;
  const [open, setOpen] = useState(count > 0);

  if (count === 0) return null;

  const stripe = tone === 'blue' ? 'bg-blue-500/60' : 'bg-rose-500/60';

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="px-1 pb-2">
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="battle-graveyard-section__trigger hover:bg-muted/30 flex w-full items-center gap-2 rounded-md px-1 py-1.5 text-left"
        >
          <span className={cn('h-3 w-0.5 rounded-full', stripe)} aria-hidden />
          <Skull className="text-muted-foreground size-3.5 shrink-0" />
          <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
            {title}
          </span>
          <Badge variant="secondary" className="h-4 px-1 text-[9px]">
            {count}
          </Badge>
          <ChevronDown
            className={cn(
              'text-muted-foreground ml-auto size-3.5 transition-transform',
              open && 'rotate-180'
            )}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-1 space-y-1 px-0.5">
        {characters.map(character => (
          <GraveyardRow
            key={character.id}
            name={character.name}
            subtitle={`HP ${character.hp.current}/${character.hp.max} · Stress ${character.stress.current}/${character.stress.max}`}
            onSelect={() => onSelect(character)}
            onRevive={() => onRevive(character)}
            onPermanentlyRemove={() => onPermanentlyRemove(character)}
          />
        ))}
        {adversaries.map(adversary => (
          <GraveyardRow
            key={adversary.id}
            name={adversary.source.name}
            subtitle={`T${adversary.source.tier} ${adversary.source.role} · HP ${adversary.hp.current}/${adversary.hp.max}`}
            onSelect={() => onSelect(adversary)}
            onRevive={() => onRevive(adversary)}
            onPermanentlyRemove={() => onPermanentlyRemove(adversary)}
          />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
