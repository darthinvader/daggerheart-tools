import { Minus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';

interface CombatPanelShelfButtonProps {
  onShelf: () => void;
  disabled?: boolean;
}

export function CombatPanelShelfButton({
  onShelf,
  disabled,
}: CombatPanelShelfButtonProps) {
  return (
    <SmartTooltip content="Hide this panel — restore from the Shelved strip in the header">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="combat-grid-panel-shelf size-5 shrink-0"
        disabled={disabled}
        onPointerDown={event => event.stopPropagation()}
        onMouseDown={event => event.stopPropagation()}
        onClick={event => {
          event.stopPropagation();
          onShelf();
        }}
        aria-label="Hide panel"
      >
        <Minus className="size-3" />
      </Button>
    </SmartTooltip>
  );
}
