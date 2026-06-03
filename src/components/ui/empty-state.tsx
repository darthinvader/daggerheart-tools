import { Link } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: LucideIcon;
  iconClassName?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
    to?: string;
    variant?: 'default' | 'outline' | 'ghost';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  iconClassName,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 text-center',
        className
      )}
    >
      {Icon && (
        <div
          className={cn(
            'from-muted to-muted/50 mb-5 flex size-20 items-center justify-center rounded-2xl bg-gradient-to-br',
            iconClassName
          )}
        >
          <Icon className="text-muted-foreground size-10" />
        </div>
      )}
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      {description && (
        <p className="text-muted-foreground mx-auto mb-6 max-w-xs text-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && (
        <Button
          variant={action.variant ?? 'default'}
          onClick={action.onClick}
          asChild={!!action.to}
          className="min-w-[160px]"
        >
          {action.to ? (
            <Link to={action.to}>{action.label}</Link>
          ) : (
            action.label
          )}
        </Button>
      )}
      {secondaryAction && (
        <Button
          variant="ghost"
          onClick={secondaryAction.onClick}
          className="mt-2"
        >
          {secondaryAction.label}
        </Button>
      )}
    </div>
  );
}
