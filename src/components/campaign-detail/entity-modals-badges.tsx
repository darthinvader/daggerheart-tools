/**
 * Entity picker modals — badge display components.
 *
 * `EntityBadgeList` wraps a labeled cluster of badges with an optional add
 * button. `RemovableBadge` is a single badge with a remove (and optional
 * click) affordance.
 */
import { Plus, X } from 'lucide-react';
import { type ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface EntityBadgeListProps {
  label: string;
  icon?: ReactNode;
  iconColor?: string;
  emptyText?: string;
  children: ReactNode;
  onAdd?: () => void;
  addLabel?: string;
}

export function EntityBadgeList({
  label,
  icon,
  iconColor = 'text-muted-foreground',
  emptyText = 'None selected',
  children,
  onAdd,
  addLabel = 'Add',
}: EntityBadgeListProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-xs">
          {icon && <span className={iconColor}>{icon}</span>}
          {label}
        </Label>
        {onAdd && (
          <Button variant="outline" size="sm" onClick={onAdd}>
            <Plus className="mr-1 h-3 w-3" />
            {addLabel}
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {children || (
          <span className="text-muted-foreground text-sm">{emptyText}</span>
        )}
      </div>
    </div>
  );
}

interface RemovableBadgeProps {
  children: ReactNode;
  icon?: ReactNode;
  onRemove: () => void;
  onClick?: () => void;
  variant?: 'default' | 'secondary' | 'outline';
  className?: string;
}

export function RemovableBadge({
  children,
  icon,
  onRemove,
  onClick,
  variant = 'secondary',
  className,
}: RemovableBadgeProps) {
  return (
    <Badge variant={variant} className={`gap-1 pr-1 ${className ?? ''}`}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="flex items-center gap-1 hover:underline"
        >
          {icon}
          {children}
        </button>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
      <button
        type="button"
        onClick={e => {
          e.stopPropagation();
          onRemove();
        }}
        className="hover:bg-muted ml-1 rounded-full p-0.5"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
