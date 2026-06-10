import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useCombatPanelShelvedItems } from './combat-item-collapse-context';

/** Inline closed-items control in the combat panel title bar. */
export function CombatPanelHeaderClosedBar() {
  const items = useCombatPanelShelvedItems();
  const [open, setOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        'combat-panel-header-closed',
        open && 'combat-panel-header-closed-open'
      )}
    >
      <button
        type="button"
        className="combat-panel-header-closed-toggle"
        aria-expanded={open}
        aria-label={`${items.length} closed item${items.length === 1 ? '' : 's'} — ${open ? 'hide' : 'show'} restore list`}
        onPointerDown={event => event.stopPropagation()}
        onMouseDown={event => event.stopPropagation()}
        onClick={event => {
          event.stopPropagation();
          setOpen(value => !value);
        }}
      >
        <span className="combat-panel-header-closed-label">Closed</span>
        <span className="combat-panel-header-closed-count">{items.length}</span>
        <ChevronDown
          className={cn(
            'combat-panel-header-closed-chevron size-3 shrink-0',
            open && 'combat-panel-header-closed-chevron-open'
          )}
          aria-hidden
        />
      </button>
      {open ? (
        <div className="combat-panel-header-closed-chips">
          {items.map(item => (
            <Button
              key={item.key}
              type="button"
              variant="outline"
              size="sm"
              className="combat-panel-header-closed-chip h-5 px-1.5 text-[9px]"
              onPointerDown={event => event.stopPropagation()}
              onMouseDown={event => event.stopPropagation()}
              onClick={event => {
                event.stopPropagation();
                item.restore();
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
